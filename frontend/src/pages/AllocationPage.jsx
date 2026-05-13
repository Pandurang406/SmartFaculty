// src/pages/AllocationPage.jsx
// THE MAIN PAGE — run the greedy algorithm and view results
// Shows assigned subjects (green) and unassigned ones (yellow)

import { useState, useEffect } from "react";
import { allocationAPI } from "../services/api";

export default function AllocationPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState(null);

  // On page load, fetch any existing allocation result
  useEffect(() => {
    loadExistingAllocation();
  }, []);

  const loadExistingAllocation = async () => {
    setFetching(true);
    try {
      // GET /allocation — gets the last run's results
      const res = await allocationAPI.get();
      setResult(res.data.data);
    } catch (err) {
      // 404 = no allocation run yet, that's fine
      if (err.response?.status !== 404) {
        console.error("Could not load allocation:", err.message);
      }
    } finally {
      setFetching(false);
    }
  };

  // ── THIS IS THE CORE ACTION ───────────────────────────────────────────────
  // When user clicks "Run Allocation", we call POST /allocate
  // The backend runs the greedy algorithm and returns results
  const runAllocation = async () => {
    setLoading(true);
    setMessage(null);
    try {
      // POST /allocate — triggers greedyAllocator.js on the server
      const res = await allocationAPI.run();
      const data = res.data;

      setResult(data.data);
      showMessage("success", data.message);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      showMessage("error", msg);
    } finally {
      setLoading(false);
    }
  };

  const resetAllocation = async () => {
    if (!window.confirm("Reset all allocations? Faculty loads will return to 0.")) return;
    try {
      await allocationAPI.reset();
      setResult(null);
      showMessage("success", "Allocation reset. You can run it again.");
    } catch (err) {
      showMessage("error", err.message);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 6000);
  };

  // Color the load bar based on percentage
  const getLoadClass = (current, max) => {
    const pct = (current / max) * 100;
    return pct >= 80 ? "high" : pct >= 50 ? "mid" : "low";
  };

  // Determine row color for faculty: overloaded = red
  const getFacultyClass = (current, max) => {
    const pct = (current / max) * 100;
    if (pct >= 100) return "overloaded-row";
    return "";
  };

  return (
    <div>
      <div className="page-header">
        <h1>WORKLOAD ALLOCATION</h1>
        <p>Run the greedy algorithm to assign subjects to faculty</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type === "success" ? "success" : "error"}`}>
          <span>{message.type === "success" ? "✓" : "✗"}</span>
          {message.text}
        </div>
      )}

      {/* ── RUN BUTTON ── */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">⚡ Greedy Scheduler</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
          The algorithm will sort subjects by credits (highest first), then assign each subject
          to the faculty member with the minimum current load who matches expertise, availability,
          and capacity constraints.
        </p>
        <div className="btn-row">
          {/* ★ MAIN BUTTON — calls POST /allocate ★ */}
          <button className="btn btn-success" onClick={runAllocation} disabled={loading}>
            {loading ? (
              <><span className="spinner" /> Running Algorithm...</>
            ) : (
              <>▶ Run Allocation</>
            )}
          </button>
          {result && (
            <button className="btn btn-ghost" onClick={resetAllocation}>
              ↺ Reset
            </button>
          )}
        </div>
      </div>

      {/* ── RESULTS ── */}
      {fetching ? (
        <div style={{ textAlign: 'center', padding: 48 }}>
          <span className="spinner" />
          <p style={{ color: 'var(--text-muted)', marginTop: 12 }}>Loading results...</p>
        </div>
      ) : result ? (
        <>
          {/* Summary stats */}
          <div className="stat-grid">
            <div className="stat-card blue">
              <div className="stat-value">{result.summary?.total_subjects || 0}</div>
              <div className="stat-label">Total Subjects</div>
            </div>
            <div className="stat-card green">
              <div className="stat-value">{result.summary?.assigned_count || 0}</div>
              <div className="stat-label">Assigned</div>
            </div>
            <div className="stat-card yellow">
              <div className="stat-value">{result.summary?.unassigned_count || 0}</div>
              <div className="stat-label">Unassigned</div>
            </div>
          </div>

          {/* ── ASSIGNED SUBJECTS TABLE ── */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">✅ Assigned Subjects ({result.assignments?.length || 0})</span>
              <span className="tag tag-green">Greedy Algorithm Output</span>
            </div>

            {result.assignments?.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">😕</div>
                <p>No subjects could be assigned. Check if faculty expertise and time slots match.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Subject</th>
                      <th>Credits</th>
                      <th>Expertise</th>
                      <th>Time Slot</th>
                      <th>Assigned Faculty</th>
                      <th>Faculty Load After</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.assignments?.map((a, i) => (
                      <tr key={i} className="assigned-row">
                        <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', fontSize: 11 }}>
                          {String(i + 1).padStart(2, "0")}
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{a.subject_name}</td>
                        <td><span className="tag tag-blue">{a.credits} cr</span></td>
                        <td><span className="tag tag-gray">{a.required_expertise}</span></td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{a.time_slot}</td>
                        <td>
                          <span style={{ color: 'var(--green)', fontWeight: 600 }}>{a.faculty_name}</span>
                        </td>
                        <td style={{ minWidth: 120 }}>
                          <div className="load-text" style={{ marginBottom: 3 }}>
                            {a.faculty_load_after} / {a.faculty_max_load} cr
                          </div>
                          <div className="load-bar-wrap">
                            <div
                              className={`load-bar-fill ${getLoadClass(a.faculty_load_after, a.faculty_max_load)}`}
                              style={{ width: `${Math.min(100, (a.faculty_load_after / a.faculty_max_load) * 100)}%` }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── UNASSIGNED SUBJECTS TABLE ── */}
          {result.unassigned?.length > 0 && (
            <div className="card">
              <div className="card-header">
                <span className="card-title">⚠ Unassigned Subjects ({result.unassigned.length})</span>
                <span className="tag tag-yellow">No eligible faculty found</span>
              </div>
              <div className="alert alert-warning" style={{ marginBottom: 16 }}>
                <span>⚠</span>
                These subjects could not be assigned. Check that faculty with matching expertise are
                available at these time slots and have sufficient load capacity.
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Credits</th>
                      <th>Required Expertise</th>
                      <th>Time Slot</th>
                      <th>Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.unassigned.map((u, i) => (
                      <tr key={i} className="unassigned-row">
                        <td style={{ fontWeight: 600 }}>{u.subject_name}</td>
                        <td><span className="tag tag-yellow">{u.credits} cr</span></td>
                        <td><span className="tag tag-gray">{u.required_expertise}</span></td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{u.time_slot}</td>
                        <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{u.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Algorithm info footer */}
          <div className="card" style={{ marginTop: 8 }}>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
              <span>ALGORITHM: {result.summary?.algorithm || "Greedy"}</span>
              <span>COMPLEXITY: {result.summary?.time_complexity || "O(n log n)"}</span>
              {result.timestamp && (
                <span>LAST RUN: {new Date(result.timestamp).toLocaleString()}</span>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="empty-state card">
          <div className="empty-icon">🎯</div>
          <p>No allocation has been run yet.</p>
          <p style={{ marginTop: 8 }}>Add faculty and subjects, then click "Run Allocation" above.</p>
        </div>
      )}
    </div>
  );
}
