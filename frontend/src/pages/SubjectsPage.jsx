// src/pages/SubjectsPage.jsx
// Add subjects and view the full subject list

import { useState, useEffect } from "react";
import { subjectAPI } from "../services/api";

const TIME_SLOTS = [
  "Mon-9AM", "Mon-11AM", "Mon-2PM", "Mon-4PM",
  "Tue-9AM", "Tue-11AM", "Tue-2PM", "Tue-4PM",
  "Wed-9AM", "Wed-11AM", "Wed-2PM", "Wed-4PM",
  "Thu-9AM", "Thu-11AM", "Thu-2PM", "Thu-4PM",
  "Fri-9AM", "Fri-11AM", "Fri-2PM", "Fri-4PM",
];

const EXPERTISE_OPTIONS = [
  "Mathematics", "Physics", "Chemistry", "Biology",
  "Computer Science", "Machine Learning", "Data Structures",
  "Database", "Networks", "Operating Systems",
  "Electronics", "Circuits", "Mechanics", "Thermodynamics",
  "English", "Economics", "Statistics",
];

export default function SubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const [form, setForm] = useState({
    name: "",
    credits: "",
    required_expertise: "",
    time_slot: "",
  });

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    setLoading(true);
    try {
      const res = await subjectAPI.getAll();
      setSubjects(res.data.data);
    } catch (err) {
      showMessage("error", "Failed to load subjects: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return showMessage("error", "Subject name is required");
    if (!form.credits || form.credits < 1) return showMessage("error", "Credits must be at least 1");
    if (!form.required_expertise) return showMessage("error", "Required expertise is needed");
    if (!form.time_slot) return showMessage("error", "Time slot is required");

    setSubmitting(true);
    try {
      // POST /subjects — adds the subject to the database
      await subjectAPI.create({
        name: form.name.trim(),
        credits: Number(form.credits),
        required_expertise: form.required_expertise,
        time_slot: form.time_slot,
      });

      showMessage("success", `Subject "${form.name}" added!`);
      setForm({ name: "", credits: "", required_expertise: "", time_slot: "" });
      fetchSubjects();
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      showMessage("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm("Delete ALL subjects?")) return;
    try {
      await subjectAPI.deleteAll();
      showMessage("success", "All subjects deleted.");
      setSubjects([]);
    } catch (err) {
      showMessage("error", err.message);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // Sort subjects: unassigned first, then by credits descending
  const sortedSubjects = [...subjects].sort((a, b) => {
    if (a.is_assigned === b.is_assigned) return b.credits - a.credits;
    return a.is_assigned ? 1 : -1;
  });

  return (
    <div>
      <div className="page-header">
        <h1>SUBJECT MANAGEMENT</h1>
        <p>Add subjects with their credit weight, required expertise, and time slot</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type === "success" ? "success" : "error"}`}>
          <span>{message.type === "success" ? "✓" : "✗"}</span>
          {message.text}
        </div>
      )}

      {/* ── ADD SUBJECT FORM ── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">+ Add Subject</span>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Subject Name</label>
            <input
              type="text"
              placeholder="e.g. Data Structures & Algorithms"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Credits</label>
            <input
              type="number"
              placeholder="e.g. 4"
              min="1"
              max="10"
              value={form.credits}
              onChange={(e) => setForm({ ...form, credits: e.target.value })}
            />
            <span className="hint">Higher credits = assigned first by the algorithm</span>
          </div>

          <div className="form-group">
            <label>Required Expertise</label>
            <select
              value={form.required_expertise}
              onChange={(e) => setForm({ ...form, required_expertise: e.target.value })}
            >
              <option value="">-- Select Expertise --</option>
              {EXPERTISE_OPTIONS.map((exp) => (
                <option key={exp} value={exp}>{exp}</option>
              ))}
            </select>
            <span className="hint">Faculty must have this expertise to be assigned</span>
          </div>

          <div className="form-group">
            <label>Time Slot</label>
            <select
              value={form.time_slot}
              onChange={(e) => setForm({ ...form, time_slot: e.target.value })}
            >
              <option value="">-- Select Time Slot --</option>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
            <span className="hint">Must match a faculty's available slot</span>
          </div>
        </div>

        <div className="btn-row">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner" /> Saving...</> : "+ Add Subject"}
          </button>
          <button className="btn btn-ghost" onClick={() =>
            setForm({ name: "", credits: "", required_expertise: "", time_slot: "" })
          }>
            Clear
          </button>
        </div>
      </div>

      {/* ── SUBJECT LIST ── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📚 Subject List ({subjects.length})</span>
          {subjects.length > 0 && (
            <button className="btn btn-danger" onClick={handleDeleteAll} style={{ padding: '6px 12px', fontSize: 10 }}>
              Delete All
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <span className="spinner" />
          </div>
        ) : subjects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <p>No subjects added yet. Use the form above.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Credits</th>
                  <th>Required Expertise</th>
                  <th>Time Slot</th>
                  <th>Status</th>
                  <th>Assigned To</th>
                </tr>
              </thead>
              <tbody>
                {sortedSubjects.map((s) => (
                  <tr key={s._id} className={s.is_assigned ? "assigned-row" : "unassigned-row"}>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.name}</td>
                    <td>
                      <span className="tag tag-blue">{s.credits} cr</span>
                    </td>
                    <td>
                      <span className="tag tag-gray">{s.required_expertise}</span>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{s.time_slot}</td>
                    <td>
                      {s.is_assigned ? (
                        <span className="tag tag-green">✓ ASSIGNED</span>
                      ) : (
                        <span className="tag tag-yellow">⚠ PENDING</span>
                      )}
                    </td>
                    <td style={{ color: s.assigned_faculty ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {s.assigned_faculty || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
