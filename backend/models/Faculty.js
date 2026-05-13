// models/Faculty.js
// Defines the shape of a "faculty" document in MongoDB
// Think of this like a table definition in SQL

const mongoose = require("mongoose");

const FacultySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Faculty name is required"],
      trim: true,
    },

    // Maximum teaching credits this faculty can handle per semester
    max_load: {
      type: Number,
      required: [true, "Max load is required"],
      min: [1, "Max load must be at least 1"],
    },

    // Array of subjects this faculty can teach, e.g. ["Math", "Physics"]
    expertise: {
      type: [String],
      required: [true, "Expertise is required"],
    },

    // Array of time slots when faculty is free, e.g. ["Mon-9AM", "Tue-11AM"]
    availability: {
      type: [String],
      required: [true, "Availability is required"],
    },

    // How many credits are already assigned to this faculty (starts at 0)
    current_load: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields automatically
  }
);

module.exports = mongoose.model("Faculty", FacultySchema);
