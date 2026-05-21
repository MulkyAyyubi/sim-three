const express = require("express");
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", authMiddleware, (req, res) => {
  const { movie_id, seat_number } = req.body;

  const user_id = req.user.id;

  db.query(
    "SELECT * FROM bookings WHERE movie_id = ? AND seat_number = ?",
    [movie_id, seat_number],
    (err, results) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (results.length > 0) {
        return res.status(400).json({
          message: "Seat already taken",
        });
      }

      db.query(
        "INSERT INTO bookings (user_id, movie_id, seat_number) VALUES (?, ?, ?)",
        [user_id, movie_id, seat_number],
        (err) => {
          if (err) {
            return res.status(500).json(err);
          }

          db.query(
            "UPDATE movies SET taken_seats = taken_seats + 1 WHERE id = ?",
            [movie_id],
            (err2) => {
              if (err2) {
                return res.status(500).json(err2);
              }

              res.json({
                message: "Booking success",
              });
            },
          );
        },
      );
    },
  );
});

router.get("/me", authMiddleware, (req, res) => {
  db.query(
    `SELECT b.id, b.movie_id, b.seat_number, m.title, m.image, m.price
     FROM bookings b
     JOIN movies m ON b.movie_id = m.id
     WHERE b.user_id = ?`,
    [req.user.id],
    (err, results) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(results);
    },
  );
});

router.delete("/:bookingId", authMiddleware, (req, res) => {
  const { bookingId } = req.params;
  const user_id = req.user.id;

  db.query(
    "SELECT movie_id FROM bookings WHERE id = ? AND user_id = ?",
    [bookingId, user_id],
    (err, results) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "Booking not found" });
      }

      const movieId = results[0].movie_id;

      db.query(
        "DELETE FROM bookings WHERE id = ?",
        [bookingId],
        (err2, deleteResult) => {
          if (err2) {
            return res.status(500).json(err2);
          }

          if (deleteResult.affectedRows === 0) {
            return res.status(404).json({ message: "Booking not found" });
          }

          db.query(
            "UPDATE movies SET taken_seats = CASE WHEN taken_seats > 0 THEN taken_seats - 1 ELSE 0 END WHERE id = ?",
            [movieId],
            (err3) => {
              if (err3) {
                return res.status(500).json(err3);
              }

              res.json({ message: "Booking canceled" });
            },
          );
        },
      );
    },
  );
});

router.get("/:movieId", (req, res) => {
  db.query(
    "SELECT seat_number FROM bookings WHERE movie_id = ?",
    [req.params.movieId],
    (err, results) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.json(results);
    },
  );
});

module.exports = router;
