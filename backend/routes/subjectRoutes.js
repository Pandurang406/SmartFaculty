// routes/subjectRoutes.js
// Defines the URL endpoints for subject operations

const express = require("express");
const router = express.Router();
const {
  getAllSubjects,
  createSubject,
  deleteAllSubjects,
} = require("../controllers/subjectController");

// GET    /subjects   → Get all subjects
// POST   /subjects   → Add new subject
// DELETE /subjects   → Clear all subjects
router.get("/", getAllSubjects);
router.post("/", createSubject);
router.delete("/", deleteAllSubjects);

module.exports = router;
