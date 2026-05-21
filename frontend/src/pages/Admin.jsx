import { useEffect, useState } from "react";
import axios from "axios";

export default function Admin() {
  const [movies, setMovies] = useState([]);
  const [editingMovieId, setEditingMovieId] = useState(null);

  const [form, setForm] = useState({
    title: "",
    image: "",
    description: "",
    price: "",
  });

  async function fetchMovies() {
    const res = await axios.get("http://localhost:5000/api/movies");

    setMovies(res.data);
  }

  useEffect(() => {
    const loadMovies = async () => {
      await fetchMovies();
    };

    loadMovies();
  }, []);

  const resetForm = () => {
    setForm({
      title: "",
      image: "",
      description: "",
      price: "",
    });
    setEditingMovieId(null);
  };

  const addMovie = async () => {
    try {
      await axios.post("http://localhost:5000/api/movies", form);

      alert("Movie added");
      resetForm();
      fetchMovies();
    } catch {
      alert("Failed to add movie");
    }
  };

  const updateMovie = async () => {
    try {
      await axios.put(
        `http://localhost:5000/api/movies/${editingMovieId}`,
        form,
      );

      alert("Movie updated");
      resetForm();
      fetchMovies();
    } catch {
      alert("Failed to update movie");
    }
  };

  const saveMovie = async (e) => {
    e.preventDefault();

    if (editingMovieId) {
      return updateMovie();
    }

    await addMovie();
  };

  const editMovie = (movie) => {
    setForm({
      title: movie.title,
      image: movie.image,
      description: movie.description,
      price: movie.price,
    });
    setEditingMovieId(movie.id);
  };

  const deleteMovie = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this movie?",
    );

    if (!confirmed) return;

    try {
      await axios.delete(`http://localhost:5000/api/movies/${id}`);

      alert("Movie deleted");
      fetchMovies();

      if (editingMovieId === id) {
        resetForm();
      }
    } catch {
      alert("Failed to delete movie");
    }
  };

  const totalIncome = movies.reduce(
    (acc, movie) => acc + movie.taken_seats * movie.price,
    0,
  );

  const totalOrders = movies.reduce((acc, movie) => acc + movie.taken_seats, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* NAVBAR */}
      <nav className="bg-slate-900 border-b border-slate-800 px-8 py-5 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-yellow-400">
            The Absolute Cinema
          </h1>

          <p className="text-slate-400 text-sm">Admin Dashboard</p>
        </div>

        <div className="flex items-center gap-4 bg-slate-800 px-4 py-2 rounded-xl">
          <div className="w-12 h-12 rounded-full bg-yellow-400 flex items-center justify-center text-black font-bold text-xl">
            A
          </div>

          <div>
            <h2 className="font-bold">Admin</h2>
          </div>
        </div>
      </nav>

      <div className="p-8">
        {/* STATS */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10">
          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">Total Movies</p>

            <h1 className="text-4xl font-bold mt-3">{movies.length}</h1>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">Total Orders</p>

            <h1 className="text-4xl font-bold mt-3">{totalOrders}</h1>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">Total Income</p>

            <h1 className="text-4xl font-bold mt-3 text-green-400">
              Rp {totalIncome}
            </h1>
          </div>

          <div className="bg-slate-900 p-6 rounded-2xl">
            <p className="text-slate-400">Available Seats</p>

            <h1 className="text-4xl font-bold mt-3 text-yellow-400">
              {movies.reduce(
                (acc, movie) => acc + (movie.total_seats - movie.taken_seats),
                0,
              )}
            </h1>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ADD MOVIE */}
          <div className="lg:col-span-1 bg-slate-900 p-6 rounded-2xl h-fit">
            <h1 className="text-2xl font-bold mb-6">
              {editingMovieId ? "Edit Movie" : "Add Movie"}
            </h1>

            <form onSubmit={saveMovie} className="space-y-4">
              <input
                type="text"
                placeholder="Movie Title"
                className="w-full p-3 rounded-xl bg-slate-800 outline-none"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value,
                  })
                }
              />

              <input
                type="text"
                placeholder="Image URL"
                className="w-full p-3 rounded-xl bg-slate-800 outline-none"
                value={form.image}
                onChange={(e) =>
                  setForm({
                    ...form,
                    image: e.target.value,
                  })
                }
              />

              <textarea
                placeholder="Description"
                className="w-full p-3 rounded-xl bg-slate-800 outline-none h-32"
                value={form.description}
                onChange={(e) =>
                  setForm({
                    ...form,
                    description: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Price"
                className="w-full p-3 rounded-xl bg-slate-800 outline-none"
                value={form.price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    price: e.target.value,
                  })
                }
              />

              <div className="flex gap-4 flex-col sm:flex-row">
                <button className="w-full bg-yellow-400 text-black py-3 rounded-xl font-bold hover:scale-[1.02] transition">
                  {editingMovieId ? "Update Movie" : "Add Movie"}
                </button>

                {editingMovieId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="w-full bg-slate-700 text-white py-3 rounded-xl font-bold hover:scale-[1.02] transition"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* MOVIE LIST */}
          <div className="lg:col-span-2 bg-slate-900 p-6 rounded-2xl">
            <h1 className="text-2xl font-bold mb-6">Movie Management</h1>

            <div className="space-y-5">
              {movies.map((movie) => (
                <div
                  key={movie.id}
                  className="bg-slate-800 rounded-2xl p-4 flex flex-col md:flex-row gap-5"
                >
                  <img
                    src={movie.image}
                    alt={movie.title}
                    className="w-full md:w-40 h-56 object-cover rounded-xl"
                  />

                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h1 className="text-2xl font-bold">{movie.title}</h1>

                        <p className="text-yellow-400 mt-2">Rp {movie.price}</p>
                      </div>

                      <div className="bg-green-500/20 text-green-400 px-4 py-2 rounded-xl text-sm font-bold">
                        Active
                      </div>
                    </div>

                    <p className="text-slate-400 mt-4 leading-relaxed">
                      {movie.description}
                    </p>

                    <div className="flex gap-4 mt-6 flex-wrap">
                      <div className="bg-slate-700 px-4 py-2 rounded-xl">
                        Seats: {movie.total_seats}
                      </div>

                      <div className="bg-red-500/20 text-red-400 px-4 py-2 rounded-xl">
                        Taken: {movie.taken_seats}
                      </div>

                      <div className="bg-green-500/20 text-green-400 px-4 py-2 rounded-xl">
                        Available: {movie.total_seats - movie.taken_seats}
                      </div>
                    </div>

                    <div className="flex gap-3 mt-6 flex-wrap">
                      <button
                        type="button"
                        onClick={() => editMovie(movie)}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl font-semibold"
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => deleteMovie(movie.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
