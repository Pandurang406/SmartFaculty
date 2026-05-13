// routes/facultyRoutes.js
// Defines the URL endpoints for faculty operations

const express = require("express");
const router = express.Router();
const {
  getAllFaculty,
  createFaculty,
  deleteAllFaculty,
} = require("../controllers/facultyController");

// GET  /faculty      → Get all faculty
// POST /faculty      → Add new faculty
// DELETE /faculty    → Clear all faculty (for reset/testing)
router.get("/", getAllFaculty);
router.post("/", createFaculty);
router.delete("/", deleteAllFaculty);

module.exports = router;
