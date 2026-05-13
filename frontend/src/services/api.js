// src/services/api.js
// ═══════════════════════════════════════════════════════════════════
// Central API service — all HTTP calls to the backend go through here
// This keeps API logic OUT of your components (clean separation)
// ═══════════════════════════════════════════════════════════════════

import axios from "axios";

// Create an axios instance with the backend base URL
// All requests will automatically prepend this URL
// So axios.get("/faculty") → calls "http://localhost:5000/faculty"
const api = axios.create({
  baseURL: "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

// ── FACULTY API ──────────────────────────────────────────────────────────────

export const facultyAPI = {
  // GET /faculty — fetch all faculty members
  getAll: () => api.get("/faculty"),

  // POST /faculty — add a new faculty member
  // data = { name, max_load, expertise, availability }
  create: (data) => api.post("/faculty", data),

  // DELETE /faculty — remove all faculty
  deleteAll: () => api.delete("/faculty"),
};

// ── SUBJECT API ──────────────────────────────────────────────────────────────

export const subjectAPI = {
  // GET /subjects — fetch all subjects
  getAll: () => api.get("/subjects"),

  // POST /subjects — add a new subject
  // data = { name, credits, required_expertise, time_slot }
  create: (data) => api.post("/subjects", data),

  // DELETE /subjects — remove all subjects
  deleteAll: () => api.delete("/subjects"),
};

// ── ALLOCATION API ───────────────────────────────────────────────────────────

export const allocationAPI = {
  // POST /allocate — run the greedy scheduling algorithm
  run: () => api.post("/allocate"),

  // GET /allocation — fetch last allocation result
  get: () => api.get("/allocation"),

  // POST /reset — reset all loads and assignments
  reset: () => api.post("/reset"),
};

export default api;
