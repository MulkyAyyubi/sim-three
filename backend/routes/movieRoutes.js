const express = require("express");
const db = require("../config/db");

const router = express.Router();

router.get("/", (req, res) => {
  db.query("SELECT * FROM movies", (err, results) => {
    if (err) return res.status(500).json(err);

    res.json(results);
  });
});

router.post("/", (req, res) => {
  const { title, image, description, price } = req.body;

  db.query(
    "INSERT INTO movies (title,image,description,price) VALUES (?, ?, ?, ?)",
    [title, image, description, price],
    (err) => {
      if (err) return res.status(500).json(err);

      res.json({
        message: "Movie added",
      });
    },
  );
});

router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { title, image, description, price } = req.body;

  db.query(
    "UPDATE movies SET title = ?, image = ?, description = ?, price = ? WHERE id = ?",
    [title, image, description, price, id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Movie not found" });
      }

      res.json({ message: "Movie updated" });
    },
  );
});

router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM movies WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json(err);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Movie not found" });
    }

    res.json({ message: "Movie deleted" });
  });
});

module.exports = router;
