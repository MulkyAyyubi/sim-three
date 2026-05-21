import { useEffect, useState } from "react";
import axios from "axios";
import heroImage from "../assets/hero.jpg";

export default function Dashboard() {
  const [movies, setMovies] = useState([]);
  const [takenSeats, setTakenSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  const [activeMovie, setActiveMovie] = useState(null);

  const fetchMovies = async () => {
    const res = await axios.get("http://localhost:5000/api/movies");

    setMovies(res.data);
  };

  async function fetchMyBookings() {
    const token = localStorage.getItem("token");

    if (!token) {
      setMyBookings([]);
      return;
    }

    setBookingsLoading(true);

    try {
      const res = await axios.get("http://localhost:5000/api/bookings/me", {
        headers: {
          authorization: token,
        },
      });

      setMyBookings(res.data);
    } catch {
      setMyBookings([]);
    } finally {
      setBookingsLoading(false);
    }
  }

  useEffect(() => {
    const loadPage = async () => {
      await fetchMovies();

      if (localStorage.getItem("token")) {
        await fetchMyBookings();
      }
    };

    loadPage();
  }, []);

  const fetchTakenSeats = async (movieId) => {
    setActiveMovie(movieId);

    const res = await axios.get(
      `http://localhost:5000/api/bookings/${movieId}`,
    );

    setTakenSeats(res.data);
  };

  const toggleSeat = (seatNumber) => {
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter((seat) => seat !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  const handleBooking = async (movieId) => {
    try {
      for (let seat of selectedSeats) {
        await axios.post(
          "http://localhost:5000/api/bookings",
          {
            movie_id: movieId,
            seat_number: seat,
          },
          {
            headers: {
              authorization: localStorage.getItem("token"),
            },
          },
        );
      }

      alert("Booking success");

      setSelectedSeats([]);

      fetchTakenSeats(movieId);
      fetchMovies();
      await fetchMyBookings();
    } catch {
      alert("Booking failed");
    }
  };

  const cancelBooking = async (bookingId, movieId) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("You need to be logged in to cancel bookings.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    try {
      await axios.delete(`http://localhost:5000/api/bookings/${bookingId}`, {
        headers: {
          authorization: token,
        },
      });

      alert("Booking canceled");
      await fetchMyBookings();
      fetchMovies();

      if (activeMovie === movieId) {
        fetchTakenSeats(movieId);
      }
    } catch {
      alert("Cancel failed");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="rounded-[32px] overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.16),_transparent_35%),_linear-gradient(180deg,_#0f172a,_#020617)] mb-16 shadow-2xl shadow-yellow-500/10">
        <div className="grid lg:grid-cols-2 gap-10 p-12 lg:p-20 items-center">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.35em] text-yellow-400">
              Now Showing
            </p>
            <h1 className="text-5xl lg:text-6xl font-extrabold text-white leading-tight">
              Welcome to The Absolute Cinema
            </h1>
            <p className="text-slate-300 text-base lg:text-lg max-w-xl">
              Pick your favorite movie, choose the best seats, and enjoy a
              premium booking experience built just for film lovers.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("movies-section")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="bg-yellow-400 text-black px-8 py-4 rounded-2xl font-bold shadow-xl shadow-yellow-500/20 hover:scale-[1.02] transition"
              >
                Explore Movies
              </button>
              <button
                type="button"
                onClick={async () => {
                  await fetchMyBookings();
                  document
                    .getElementById("bookings-section")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="border border-slate-700 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-slate-800 transition"
              >
                My Bookings
              </button>
            </div>
          </div>

          <div className="relative rounded-[28px] overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl shadow-slate-950/40">
            <img
              src={heroImage}
              alt="Cinema experience"
              className="w-full h-[520px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/10 to-transparent" />
            <div className="absolute bottom-6 left-6 text-white">
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">
                Feel the moment
              </p>
              <h2 className="text-3xl font-bold">Big Screen. Big Dreams.</h2>
            </div>
          </div>
        </div>
      </div>

      <div
        id="bookings-section"
        className="rounded-3xl bg-slate-900 border border-slate-800 p-10 mb-12"
      >
        <div className="flex flex-col lg:flex-row gap-8 items-center">
          <div className="flex-1">
            <p className="text-sm uppercase tracking-[0.35em] text-yellow-400">
              Booking Center
            </p>
            <h2 className="text-4xl text-white font-bold mt-3">My Bookings</h2>
            <p className="text-slate-300 mt-4 max-w-2xl">
              This button scrolls to your booking section on this page. Pick
              seats for a movie and confirm them in the seat map to complete
              your booking.
            </p>
            <div className="mt-8 bg-slate-950/70 border border-slate-800 rounded-3xl p-6">
              {bookingsLoading ? (
                <p className="text-slate-300">Loading bookings...</p>
              ) : myBookings.length === 0 ? (
                <p className="text-slate-300">
                  No bookings yet. Choose seats on a movie card to create one.
                </p>
              ) : (
                <div className="space-y-4">
                  {myBookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-3xl bg-slate-900 border border-slate-800 p-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div>
                          <h3 className="text-xl text-white font-semibold">
                            {booking.title}
                          </h3>
                          <p className="text-slate-400 mt-2">
                            Seat:{" "}
                            <span className="text-yellow-400">
                              {booking.seat_number}
                            </span>
                          </p>
                          <p className="text-slate-400 mt-1">
                            Price:{" "}
                            <span className="text-yellow-400">
                              Rp {booking.price}
                            </span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            cancelBooking(booking.id, booking.movie_id)
                          }
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-2xl font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-slate-950/50 border border-slate-800 p-8 max-w-xl">
            <p className="text-slate-400">Current behavior:</p>
            <h3 className="text-2xl text-white font-semibold mt-3">
              Choose seats and confirm your booking
            </h3>
            <p className="text-slate-400 mt-4">
              After clicking “Choose Seats” on a movie card, the seat map
              appears and you can confirm your booking from there.
            </p>
          </div>
        </div>
      </div>

      <h1 className="text-5xl text-white font-bold mb-10">
        The Absolute Cinema
      </h1>

      <div id="movies-section" className="grid gap-10">
        {movies.map((movie) => (
          <div key={movie.id} className="bg-slate-900 rounded-3xl p-6">
            <div className="flex flex-col lg:flex-row gap-8">
              <img
                src={movie.image}
                alt={movie.title}
                className="w-full lg:w-72 h-[420px] object-cover rounded-2xl"
              />

              <div className="flex-1">
                <h1 className="text-4xl text-white font-bold">{movie.title}</h1>

                <p className="text-yellow-400 mt-3 text-xl">Rp {movie.price}</p>

                <p className="text-slate-300 mt-4 leading-relaxed">
                  {movie.description}
                </p>

                <button
                  onClick={() => fetchTakenSeats(movie.id)}
                  className="bg-yellow-400 px-6 py-3 rounded-xl font-bold mt-6"
                >
                  Choose Seats
                </button>

                {activeMovie === movie.id && (
                  <>
                    <div className="bg-gray-300 text-center py-3 rounded-xl mt-8 mb-8 font-bold">
                      SCREEN
                    </div>

                    <div className="grid grid-cols-5 gap-4">
                      {[...Array(30)].map((_, index) => {
                        const seatNumber = index + 1;

                        const taken = takenSeats.find(
                          (seat) => seat.seat_number === seatNumber,
                        );

                        const selected = selectedSeats.includes(seatNumber);

                        return (
                          <button
                            key={index}
                            disabled={taken}
                            onClick={() => toggleSeat(seatNumber)}
                            className={`
                              h-14 rounded-xl font-bold text-white transition
                              ${
                                taken
                                  ? "bg-red-500"
                                  : selected
                                    ? "bg-yellow-400 text-black"
                                    : "bg-green-500 hover:bg-green-600"
                              }
                            `}
                          >
                            {seatNumber}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-8 bg-slate-800 p-6 rounded-2xl">
                      <h2 className="text-2xl text-white font-bold">
                        Booking Summary
                      </h2>

                      <p className="text-slate-300 mt-3">Selected Seats:</p>

                      <div className="flex gap-2 flex-wrap mt-3">
                        {selectedSeats.map((seat) => (
                          <div
                            key={seat}
                            className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-bold"
                          >
                            {seat}
                          </div>
                        ))}
                      </div>

                      <h2 className="text-3xl text-green-400 font-bold mt-6">
                        Total: Rp {selectedSeats.length * movie.price}
                      </h2>

                      <button
                        onClick={() => handleBooking(movie.id)}
                        className="bg-green-500 px-8 py-4 rounded-xl font-bold text-white mt-6"
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
