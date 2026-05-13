// controllers/facultyController.js
// Handles all faculty-related API logic
// Automatically uses MongoDB or JSON storage based on .env setting

const useJSON = process.env.USE_JSON_STORAGE === "true";

// Conditionally import the right data source
const Faculty = useJSON ? null : require("../models/Faculty");
const { facultyStorage } = useJSON ? require("../config/jsonStorage") : {};

// ── GET /faculty ─────────────────────────────────────────────────────────────
// Returns all faculty members from the database
const getAllFaculty = async (req, res) => {
  try {
    const faculty = useJSON
      ? facultyStorage.getAll()
      : await Faculty.find().sort({ createdAt: -1 }); // newest first

    res.status(200).json({
      success: true,
      count: faculty.length,
      data: faculty,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── POST /faculty ─────────────────────────────────────────────────────────────
// Adds a new faculty member
// Expected request body:
// {
//   "name": "Dr. Smith",
//   "max_load": 12,
//   "expertise": ["Math", "Physics"],
//   "availability": ["Mon-9AM", "Tue-11AM", "Wed-2PM"]
// }
const createFaculty = async (req, res) => {
  try {
    const { name, max_load, expertise, availability } = req.body;

    // Basic validation — all fields are required
    if (!name || !max_load || !expertise || !availability) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: name, max_load, expertise, availability",
      });
    }

    // Normalize expertise: trim whitespace from each item
    const cleanedExpertise = Array.isArray(expertise)
      ? expertise.map((e) => e.trim())
      : [expertise.trim()];

    const cleanedAvailability = Array.isArray(availability)
      ? availability.map((a) => a.trim())
      : [availability.trim()];

    let faculty;

    if (useJSON) {
      faculty = facultyStorage.create({
        name,
        max_load: Number(max_load),
        expertise: cleanedExpertise,
        availability: cleanedAvailability,
        current_load: 0,
      });
    } else {
      faculty = await Faculty.create({
        name,
        max_load: Number(max_load),
        expertise: cleanedExpertise,
        availability: cleanedAvailability,
        current_load: 0,
      });
    }

    res.status(201).json({
      success: true,
      message: "Faculty added successfully",
      data: faculty,
    });
  } catch (error) {
    // Handle duplicate/validation errors from Mongoose
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /faculty ───────────────────────────────────────────────────────────
// Clears all faculty (useful for testing/reset)
const deleteAllFaculty = async (req, res) => {
  try {
    if (useJSON) {
      facultyStorage.deleteAll();
    } else {
      await Faculty.deleteMany({});
    }
    res.status(200).json({ success: true, message: "All faculty deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllFaculty, createFaculty, deleteAllFaculty };
