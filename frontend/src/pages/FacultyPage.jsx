// src/pages/FacultyPage.jsx
// Add faculty members and view existing ones

import { useState, useEffect } from "react";
import { facultyAPI } from "../services/api";

// ── Predefined time slots (makes input easier for users) ──────────────────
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

export default function FacultyPage() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  // Form state
  const [form, setForm] = useState({
    name: "",
    max_load: "",
    expertise: [],        // array of selected expertise strings
    availability: [],     // array of selected time slots
    expertiseInput: "",   // for custom expertise text input
  });

  useEffect(() => {
    fetchFaculty();
  }, []);

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const res = await facultyAPI.getAll();
      setFaculty(res.data.data);
    } catch (err) {
      showMessage("error", "Failed to load faculty: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Toggle expertise in the selected list
  const toggleExpertise = (exp) => {
    setForm((prev) => ({
      ...prev,
      expertise: prev.expertise.includes(exp)
        ? prev.expertise.filter((e) => e !== exp)
        : [...prev.expertise, exp],
    }));
  };

  // Add custom expertise from text input
  const addCustomExpertise = () => {
    const val = form.expertiseInput.trim();
    if (val && !form.expertise.includes(val)) {
      setForm((prev) => ({
        ...prev,
        expertise: [...prev.expertise, val],
        expertiseInput: "",
      }));
    }
  };

  // Toggle a time slot in the availability list
  const toggleSlot = (slot) => {
    setForm((prev) => ({
      ...prev,
      availability: prev.availability.includes(slot)
        ? prev.availability.filter((s) => s !== slot)
        : [...prev.availability, slot],
    }));
  };

  const handleSubmit = async () => {
    // Validate all fields before submitting
    if (!form.name.trim()) return showMessage("error", "Name is required");
    if (!form.max_load) return showMessage("error", "Max load is required");
    if (form.expertise.length === 0) return showMessage("error", "Select at least one expertise");
    if (form.availability.length === 0) return showMessage("error", "Select at least one time slot");

    setSubmitting(true);
    try {
      // POST /faculty with form data
      // api.js converts this to: axios.post("http://localhost:5000/faculty", {...})
      await facultyAPI.create({
        name: form.name.trim(),
        max_load: Number(form.max_load),
        expertise: form.expertise,
        availability: form.availability,
      });

      showMessage("success", `Faculty "${form.name}" added successfully!`);

      // Reset the form
      setForm({ name: "", max_load: "", expertise: [], availability: [], expertiseInput: "" });

      // Refresh the faculty list
      fetchFaculty();
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      showMessage("error", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAll = async () => {
    if (!window.confirm("Delete ALL faculty? This cannot be undone.")) return;
    try {
      await facultyAPI.deleteAll();
      showMessage("success", "All faculty deleted.");
      setFaculty([]);
    } catch (err) {
      showMessage("error", err.message);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000); // auto-dismiss after 4s
  };

  // Compute load percentage for the progress bar
  const getLoadPercent = (current, max) => Math.min(100, Math.round((current / max) * 100));
  const getLoadClass = (pct) => (pct >= 80 ? "high" : pct >= 50 ? "mid" : "low");

  return (
    <div>
      <div className="page-header">
        <h1>FACULTY MANAGEMENT</h1>
        <p>Add faculty members with their expertise and available time slots</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type === "success" ? "success" : "error"}`}>
          <span>{message.type === "success" ? "✓" : "✗"}</span>
          {message.text}
        </div>
      )}

      {/* ── ADD FACULTY FORM ── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">+ Add Faculty Member</span>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="e.g. Dr. Aisha Sharma"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Max Load (credits)</label>
            <input
              type="number"
              placeholder="e.g. 12"
              min="1"
              max="30"
              value={form.max_load}
              onChange={(e) => setForm({ ...form, max_load: e.target.value })}
            />
            <span className="hint">Max total credits this faculty can teach</span>
          </div>
        </div>

        {/* Expertise selector */}
        <div className="form-group" style={{ marginTop: 16 }}>
          <label>Expertise Areas</label>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6, marginBottom: 8 }}>
            {EXPERTISE_OPTIONS.map((exp) => (
              <button
                key={exp}
                className={`tag ${form.expertise.includes(exp) ? "tag-blue" : "tag-gray"}`}
                style={{ cursor: 'pointer', padding: '4px 10px', fontSize: 11 }}
                onClick={() => toggleExpertise(exp)}
                type="button"
              >
                {exp}
              </button>
            ))}
          </div>
          {/* Custom expertise input */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder="Custom expertise (type & press Add)"
              value={form.expertiseInput}
              onChange={(e) => setForm({ ...form, expertiseInput: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && addCustomExpertise()}
              style={{ flex: 1 }}
            />
            <button className="btn btn-ghost" onClick={addCustomExpertise} type="button">Add</button>
          </div>
          {form.expertise.length > 0 && (
            <div style={{ marginTop: 6 }}>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Selected: </span>
              {form.expertise.map((e) => (
                <span key={e} className="tag tag-blue" style={{ cursor: 'pointer' }} onClick={() => toggleExpertise(e)}>
                  {e} ×
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Availability selector */}
        <div className="form-group" style={{ marginTop: 16 }}>
          <label>Availability (select time slots)</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 6, marginTop: 6 }}>
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                className={`tag ${form.availability.includes(slot) ? "tag-green" : "tag-gray"}`}
                style={{ cursor: 'pointer', padding: '6px 8px', fontSize: 11, textAlign: 'center' }}
                onClick={() => toggleSlot(slot)}
                type="button"
              >
                {slot}
              </button>
            ))}
          </div>
          <span className="hint">{form.availability.length} slot(s) selected</span>
        </div>

        <div className="btn-row">
          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
            {submitting ? <><span className="spinner" /> Saving...</> : "+ Add Faculty"}
          </button>
          <button className="btn btn-ghost" onClick={() =>
            setForm({ name: "", max_load: "", expertise: [], availability: [], expertiseInput: "" })
          }>
            Clear
          </button>
        </div>
      </div>

      {/* ── FACULTY LIST ── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📋 Faculty List ({faculty.length})</span>
          {faculty.length > 0 && (
            <button className="btn btn-danger" onClick={handleDeleteAll} style={{ padding: '6px 12px', fontSize: 10 }}>
              Delete All
            </button>
          )}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 32 }}>
            <span className="spinner" />
          </div>
        ) : faculty.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👨‍🏫</div>
            <p>No faculty added yet. Use the form above to add faculty members.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Expertise</th>
                  <th>Availability</th>
                  <th>Load</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map((f) => {
                  const pct = getLoadPercent(f.current_load, f.max_load);
                  const isOverloaded = pct >= 100;
                  return (
                    <tr key={f._id} className={isOverloaded ? "overloaded-row" : ""}>
                      <td>
                        <strong style={{ color: 'var(--text-primary)' }}>{f.name}</strong>
                        {isOverloaded && <span className="tag tag-red" style={{ marginLeft: 8 }}>OVERLOADED</span>}
                      </td>
                      <td>
                        {f.expertise.map((e) => (
                          <span key={e} className="tag tag-blue">{e}</span>
                        ))}
                      </td>
                      <td>
                        {f.availability.slice(0, 4).map((s) => (
                          <span key={s} className="tag tag-gray">{s}</span>
                        ))}
                        {f.availability.length > 4 && (
                          <span className="tag tag-gray">+{f.availability.length - 4} more</span>
                        )}
                      </td>
                      <td style={{ minWidth: 120 }}>
                        <div className="load-text">{f.current_load} / {f.max_load} cr</div>
                        <div className="load-bar-wrap">
                          <div
                            className={`load-bar-fill ${getLoadClass(pct)}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
