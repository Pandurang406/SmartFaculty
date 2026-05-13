// server.js
// ═══════════════════════════════════════════════════════
// Smart Faculty Workload Allocation System — Backend
// Entry point: starts the Express server
// ═══════════════════════════════════════════════════════

require("dotenv").config(); // Load .env variables FIRST

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// ── Middleware ───────────────────────────────────────────
// CORS: allows the React frontend (port 5173) to call this API (port 5000)
// Without this, browsers block cross-origin requests for security
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// Parse incoming JSON request bodies
// Required so req.body works in controllers
app.use(express.json());

// ── Connect to Database ──────────────────────────────────
connectDB();

// ── Routes ───────────────────────────────────────────────
// Mount each router at its base path
// e.g. POST /faculty calls the router in facultyRoutes.js
app.use("/faculty", require("./routes/facultyRoutes"));
app.use("/subjects", require("./routes/subjectRoutes"));
app.use("/", require("./routes/allocationRoutes")); // /allocate, /allocation, /reset

// ── Health Check ─────────────────────────────────────────
// Visit http://localhost:5000/health to verify server is running
app.get("/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Smart Faculty Allocation System API is running",
    storage: process.env.USE_JSON_STORAGE === "true" ? "JSON Files" : "MongoDB",
    timestamp: new Date().toISOString(),
  });
});

// ── 404 Handler ───────────────────────────────────────────
// Catches any request to an endpoint that doesn't exist
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.url} not found` });
});

// ── Global Error Handler ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// ── Start Server ──────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("\n═══════════════════════════════════════════");
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Storage: ${process.env.USE_JSON_STORAGE === "true" ? "JSON Files" : "MongoDB"}`);
  console.log(`🔍 Health: http://localhost:${PORT}/health`);
  console.log("═══════════════════════════════════════════\n");
});
