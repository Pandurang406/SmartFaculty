// models/Subject.js
// Defines the shape of a "subject" document in MongoDB

const mongoose = require("mongoose");

const SubjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
    },

    // Credit hours for this subject — also used as its PRIORITY in greedy algorithm
    // Higher credits = assigned first
    credits: {
      type: Number,
      required: [true, "Credits are required"],
      min: [1, "Credits must be at least 1"],
    },

    // What expertise a faculty must have to teach this subject
    // e.g. "Machine Learning", "Database"
    required_expertise: {
      type: String,
      required: [true, "Required expertise is required"],
      trim: true,
    },

    // The specific time slot this subject occupies, e.g. "Mon-9AM"
    time_slot: {
      type: String,
      required: [true, "Time slot is required"],
      trim: true,
    },

    // After allocation, stores the faculty's name who is assigned
    assigned_faculty: {
      type: String,
      default: null,
    },

    // Whether this subject has been successfully assigned
    is_assigned: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Subject", SubjectSchema);
