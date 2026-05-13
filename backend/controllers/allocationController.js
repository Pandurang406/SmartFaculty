// controllers/allocationController.js
// Orchestrates the greedy allocation process
// Flow: fetch faculty + subjects → run algorithm → save results → return

const useJSON = process.env.USE_JSON_STORAGE === "true";

const Faculty = useJSON ? null : require("../models/Faculty");
const Subject = useJSON ? null : require("../models/Subject");
const { facultyStorage, subjectStorage, allocationStorage } = useJSON
  ? require("../config/jsonStorage")
  : {};

const { greedyAllocate } = require("../algorithm/greedyAllocator");

// ── POST /allocate ────────────────────────────────────────────────────────────
// Runs the greedy algorithm and stores the results
// This is the MAIN endpoint — called when user clicks "Run Allocation"
const runAllocation = async (req, res) => {
  try {
    // 1. Load all faculty and subjects from the database
    let faculty, subjects;

    if (useJSON) {
      faculty = facultyStorage.getAll();
      subjects = subjectStorage.getAll();
    } else {
      faculty = await Faculty.find();
      subjects = await Subject.find();
    }

    // 2. Guard: need at least 1 faculty and 1 subject to run
    if (faculty.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No faculty found. Please add faculty first.",
      });
    }
    if (subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No subjects found. Please add subjects first.",
      });
    }

    // 3. Convert Mongoose documents to plain JS objects for the algorithm
    const facultyData = useJSON
      ? faculty
      : faculty.map((f) => f.toObject());

    const subjectData = useJSON
      ? subjects
      : subjects.map((s) => s.toObject());

    // 4. ★ RUN THE GREEDY ALGORITHM ★
    const result = greedyAllocate(subjectData, facultyData);

    // 5. Save updated faculty loads back to the database
    if (useJSON) {
      // Update each faculty's current_load in JSON storage
      const allFaculty = facultyStorage.getAll();
      const updatedFaculty = allFaculty.map((f) => {
        const updated = result.updatedFaculty.find((u) => u._id === f._id);
        return updated ? { ...f, current_load: updated.current_load } : f;
      });
      facultyStorage.updateAll(updatedFaculty);

      // Update each subject's assignment status in JSON storage
      const allSubjects = subjectStorage.getAll();
      const updatedSubjects = allSubjects.map((s) => {
        const assignment = result.assignments.find((a) => a.subject_id === s._id);
        if (assignment) {
          return { ...s, is_assigned: true, assigned_faculty: assignment.faculty_name };
        }
        return { ...s, is_assigned: false, assigned_faculty: null };
      });
      subjectStorage.updateAll(updatedSubjects);

    } else {
      // MongoDB: batch-update each faculty's current_load
      for (const updatedF of result.updatedFaculty) {
        await Faculty.findByIdAndUpdate(updatedF._id, {
          current_load: updatedF.current_load,
        });
      }

      // MongoDB: update each subject with assignment info
      for (const assignment of result.assignments) {
        await Subject.findByIdAndUpdate(assignment.subject_id, {
          is_assigned: true,
          assigned_faculty: assignment.faculty_name,
        });
      }

      // Reset subjects that are unassigned
      for (const unassigned of result.unassigned) {
        await Subject.findByIdAndUpdate(unassigned.subject_id, {
          is_assigned: false,
          assigned_faculty: null,
        });
      }
    }

    // 6. Build and store the final allocation report
    const allocationReport = {
      timestamp: new Date().toISOString(),
      summary: result.summary,
      assignments: result.assignments,
      unassigned: result.unassigned,
    };

    if (useJSON) {
      allocationStorage.save(allocationReport);
    }

    // 7. Return the full result to the frontend
    res.status(200).json({
      success: true,
      message: `Allocation complete! ${result.summary.assigned_count} subjects assigned, ${result.summary.unassigned_count} unassigned.`,
      data: allocationReport,
    });
  } catch (error) {
    console.error("Allocation error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── GET /allocation ───────────────────────────────────────────────────────────
// Returns the most recent allocation results
const getAllocation = async (req, res) => {
  try {
    if (useJSON) {
      const result = allocationStorage.get();
      if (!result) {
        return res.status(404).json({
          success: false,
          message: "No allocation has been run yet. Click 'Run Allocation' first.",
        });
      }
      return res.status(200).json({ success: true, data: result });
    }

    // For MongoDB version: re-fetch and rebuild from current DB state
    const subjects = await Subject.find();
    const faculty = await Faculty.find();

    const assignments = subjects
      .filter((s) => s.is_assigned)
      .map((s) => ({
        subject_name: s.name,
        credits: s.credits,
        required_expertise: s.required_expertise,
        time_slot: s.time_slot,
        faculty_name: s.assigned_faculty,
      }));

    const unassigned = subjects
      .filter((s) => !s.is_assigned)
      .map((s) => ({
        subject_name: s.name,
        credits: s.credits,
        required_expertise: s.required_expertise,
        time_slot: s.time_slot,
      }));

    res.status(200).json({
      success: true,
      data: {
        assignments,
        unassigned,
        summary: {
          total_subjects: subjects.length,
          assigned_count: assignments.length,
          unassigned_count: unassigned.length,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── POST /reset ───────────────────────────────────────────────────────────────
// Resets all current_load values to 0 and clears assignment data
const resetAllocation = async (req, res) => {
  try {
    if (useJSON) {
      // Reset all faculty current_load to 0
      const allFaculty = facultyStorage.getAll();
      facultyStorage.updateAll(allFaculty.map((f) => ({ ...f, current_load: 0 })));

      // Reset all subjects assignment
      const allSubjects = subjectStorage.getAll();
      subjectStorage.updateAll(
        allSubjects.map((s) => ({ ...s, is_assigned: false, assigned_faculty: null }))
      );

      allocationStorage.save(null);
    } else {
      await Faculty.updateMany({}, { current_load: 0 });
      await Subject.updateMany({}, { is_assigned: false, assigned_faculty: null });
    }

    res.status(200).json({ success: true, message: "Allocation reset successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { runAllocation, getAllocation, resetAllocation };
