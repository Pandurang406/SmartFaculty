// routes/allocationRoutes.js
// Defines the URL endpoints for the greedy allocation algorithm

const express = require("express");
const router = express.Router();
const {
  runAllocation,
  getAllocation,
  resetAllocation,
} = require("../controllers/allocationController");

// POST /allocate   → Run the greedy algorithm
// GET  /allocation → Get last allocation result
// POST /reset      → Reset all loads and assignments
router.post("/allocate", runAllocation);
router.get("/allocation", getAllocation);
router.post("/reset", resetAllocation);

module.exports = router;
