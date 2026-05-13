// controllers/subjectController.js
// Handles all subject-related API logic

const useJSON = process.env.USE_JSON_STORAGE === "true";

const Subject = useJSON ? null : require("../models/Subject");
const { subjectStorage } = useJSON ? require("../config/jsonStorage") : {};

// ── GET /subjects ─────────────────────────────────────────────────────────────
// Returns all subjects from database
const getAllSubjects = async (req, res) => {
  try {
    const subjects = useJSON
      ? subjectStorage.getAll()
      : await Subject.find().sort({ credits: -1 }); // highest credits first

    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── POST /subjects ────────────────────────────────────────────────────────────
// Adds a new subject
// Expected request body:
// {
//   "name": "Data Structures",
//   "credits": 4,
//   "required_expertise": "Computer Science",
//   "time_slot": "Mon-9AM"
// }
const createSubject = async (req, res) => {
  try {
    const { name, credits, required_expertise, time_slot } = req.body;

    if (!name || !credits || !required_expertise || !time_slot) {
      return res.status(400).json({
        success: false,
        message: "All fields are required: name, credits, required_expertise, time_slot",
      });
    }

    let subject;

    if (useJSON) {
      subject = subjectStorage.create({
        name,
        credits: Number(credits),
        required_expertise: required_expertise.trim(),
        time_slot: time_slot.trim(),
        assigned_faculty: null,
        is_assigned: false,
      });
    } else {
      subject = await Subject.create({
        name,
        credits: Number(credits),
        required_expertise: required_expertise.trim(),
        time_slot: time_slot.trim(),
      });
    }

    res.status(201).json({
      success: true,
      message: "Subject added successfully",
      data: subject,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(", ") });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── DELETE /subjects ──────────────────────────────────────────────────────────
// Clears all subjects (useful for testing/reset)
const deleteAllSubjects = async (req, res) => {
  try {
    if (useJSON) {
      subjectStorage.deleteAll();
    } else {
      await Subject.deleteMany({});
    }
    res.status(200).json({ success: true, message: "All subjects deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllSubjects, createSubject, deleteAllSubjects };
