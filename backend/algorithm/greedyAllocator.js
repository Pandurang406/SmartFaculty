// algorithm/greedyAllocator.js
// ═══════════════════════════════════════════════════════════════════════════
// GREEDY SCHEDULING ALGORITHM — Smart Faculty Workload Allocation
// ═══════════════════════════════════════════════════════════════════════════
//
// PROBLEM: Assign subjects to faculty such that:
//   • Faculty workload doesn't exceed their max_load
//   • Subjects are handled by priority (higher credits = higher priority)
//   • Faculty expertise matches the subject's requirement
//   • No time slot conflict (a faculty can't teach two subjects at same time)
//
// GREEDY STRATEGY:
//   Always pick the "locally best" faculty for each subject — the one with
//   the MINIMUM current load who still qualifies. This doesn't guarantee a
//   globally optimal solution but is fast and works well in practice.
//
// ───────────────────────────────────────────────────────────────────────────
// PSEUDOCODE:
// ───────────────────────────────────────────────────────────────────────────
//   FUNCTION greedyAllocate(subjects, faculty):
//     1. Sort subjects by credits DESCENDING  ← higher priority first
//     2. Initialize assigned_slots = {} for each faculty  ← track busy times
//     3. FOR each subject in sorted subjects:
//          a. Filter faculty where:
//               - expertise includes subject.required_expertise
//               - subject.time_slot NOT in faculty's assigned_slots
//               - current_load + subject.credits ≤ max_load
//          b. IF eligible faculty found:
//               - Pick faculty with MINIMUM current_load  ← greedy choice
//               - Assign subject to that faculty
//               - Update faculty's current_load += subject.credits
//               - Record time slot as occupied
//               - Mark subject as assigned
//          c. ELSE:
//               - Mark subject as "Unassigned"
//     4. RETURN allocation results
//
// ───────────────────────────────────────────────────────────────────────────
// TIME COMPLEXITY:
//   • Sorting subjects: O(n log n)  where n = number of subjects
//   • For each subject, scanning faculty: O(n × m) where m = faculty count
//   • OVERALL: O(n log n + n×m) ≈ O(n log n) when m is small/constant
// ───────────────────────────────────────────────────────────────────────────

/**
 * Main allocation function
 * @param {Array} subjects - List of subject objects from DB
 * @param {Array} faculty  - List of faculty objects from DB
 * @returns {Object}       - { assignments, unassigned, updatedFaculty }
 */
function greedyAllocate(subjects, faculty) {
  // ── STEP 1: Deep copy to avoid mutating original data ───────────────────
  // We clone so the original DB objects aren't accidentally changed here
  const facultyList = faculty.map((f) => ({
    ...f,
    current_load: f.current_load || 0,
    assigned_slots: [], // tracks which time slots this faculty is now busy
  }));

  // ── STEP 2: Sort subjects by credits DESCENDING ─────────────────────────
  // This is the GREEDY PRIORITY: high-credit subjects get first pick of faculty
  // JavaScript's sort is O(n log n) — efficient for large lists
  const sortedSubjects = [...subjects].sort((a, b) => b.credits - a.credits);

  const assignments = [];  // successful assignments
  const unassigned = [];   // subjects that couldn't be assigned

  // ── STEP 3: Process each subject in priority order ───────────────────────
  for (const subject of sortedSubjects) {

    // FILTER: find all faculty who CAN take this subject
    const eligible = facultyList.filter((f) => {
      // Check 1: Does faculty have the required expertise?
      // expertise is stored as array of strings like ["Math", "Physics"]
      const hasExpertise = f.expertise
        .map((e) => e.toLowerCase().trim())
        .includes(subject.required_expertise.toLowerCase().trim());

      // Check 2: Is faculty free at the subject's time slot?
      // assigned_slots tracks all time slots already given to this faculty
      const isAvailableAtTime =
        f.availability.includes(subject.time_slot) &&
        !f.assigned_slots.includes(subject.time_slot);

      // Check 3: Adding this subject's credits won't exceed max load
      const hasCapacity =
        f.current_load + subject.credits <= f.max_load;

      // Faculty must pass ALL three checks
      return hasExpertise && isAvailableAtTime && hasCapacity;
    });

    if (eligible.length === 0) {
      // ── No eligible faculty found → mark unassigned ───────────────────
      unassigned.push({
        subject_name: subject.name,
        credits: subject.credits,
        required_expertise: subject.required_expertise,
        time_slot: subject.time_slot,
        reason: buildUnassignedReason(subject, facultyList), // helpful debug message
      });
      continue; // move to next subject
    }

    // ── GREEDY SELECTION: Pick faculty with MINIMUM current_load ──────────
    // Among all eligible faculty, choose the least-loaded one
    // This "evens out" the workload — the core greedy insight
    const selectedFaculty = eligible.reduce((minLoadFaculty, current) =>
      current.current_load < minLoadFaculty.current_load
        ? current
        : minLoadFaculty
    );

    // ── ASSIGN: Update the selected faculty's state ───────────────────────
    selectedFaculty.current_load += subject.credits;       // add to their load
    selectedFaculty.assigned_slots.push(subject.time_slot); // mark slot as busy

    // Record this successful assignment
    assignments.push({
      subject_id: subject._id,
      subject_name: subject.name,
      credits: subject.credits,
      required_expertise: subject.required_expertise,
      time_slot: subject.time_slot,
      faculty_id: selectedFaculty._id,
      faculty_name: selectedFaculty.name,
      faculty_load_after: selectedFaculty.current_load,
      faculty_max_load: selectedFaculty.max_load,
    });
  }

  // ── STEP 4: Return results with updated faculty state ────────────────────
  return {
    assignments,
    unassigned,
    updatedFaculty: facultyList, // has updated current_load values
    summary: {
      total_subjects: subjects.length,
      assigned_count: assignments.length,
      unassigned_count: unassigned.length,
      algorithm: "Greedy — Minimum Load First",
      time_complexity: "O(n log n + n×m)",
    },
  };
}

/**
 * Builds a human-readable reason why a subject couldn't be assigned.
 * Helpful for debugging and showing in the UI.
 */
function buildUnassignedReason(subject, facultyList) {
  const reasons = [];

  // Check if ANY faculty has the expertise
  const hasExpert = facultyList.some((f) =>
    f.expertise.map((e) => e.toLowerCase()).includes(subject.required_expertise.toLowerCase())
  );
  if (!hasExpert) {
    reasons.push(`No faculty has expertise in "${subject.required_expertise}"`);
  }

  // Check if time slot availability is the issue
  const expertFaculty = facultyList.filter((f) =>
    f.expertise.map((e) => e.toLowerCase()).includes(subject.required_expertise.toLowerCase())
  );

  const anyAvailableAtTime = expertFaculty.some(
    (f) =>
      f.availability.includes(subject.time_slot) &&
      !f.assigned_slots.includes(subject.time_slot)
  );
  if (hasExpert && !anyAvailableAtTime) {
    reasons.push(`No expert faculty is available at time slot "${subject.time_slot}"`);
  }

  // Check if load capacity is the issue
  const anyHasCapacity = expertFaculty.some(
    (f) => f.current_load + subject.credits <= f.max_load
  );
  if (hasExpert && anyAvailableAtTime && !anyHasCapacity) {
    reasons.push(`All expert faculty are at or near their maximum load`);
  }

  return reasons.length > 0 ? reasons.join("; ") : "No eligible faculty found";
}

module.exports = { greedyAllocate };
