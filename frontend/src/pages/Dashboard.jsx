// src/pages/Dashboard.jsx
// Overview page: shows counts, algorithm info, and quick status

import { useState, useEffect } from "react";
import { facultyAPI, subjectAPI, allocationAPI } from "../services/api";

export default function Dashboard() {
  const [stats, setStats] = useState({
    faculty: 0,
    subjects: 0,
    assigned: 0,
    unassigned: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      // Fetch faculty and subjects in parallel using Promise.all (faster)
      const [fRes, sRes] = await Promise.all([
        facultyAPI.getAll(),
        subjectAPI.getAll(),
      ]);

      const subjects = sRes.data.data;
      const assigned = subjects.filter((s) => s.is_assigned).length;

      setStats({
        faculty: fRes.data.count,
        subjects: sRes.data.count,
        assigned,
        unassigned: subjects.length - assigned,
      });
    } catch (err) {
      console.error("Failed to fetch stats:", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>FACULTY ALLOCATION SYSTEM</h1>
        <p>Greedy scheduling algorithm — assigns subjects based on expertise, availability, and workload</p>
      </div>

      {/* Stats Row */}
      <div className="stat-grid">
        <div className="stat-card blue">
          <div className="stat-value">{loading ? "—" : stats.faculty}</div>
          <div className="stat-label">Faculty Members</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-value">{loading ? "—" : stats.subjects}</div>
          <div className="stat-label">Subjects</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value">{loading ? "—" : stats.assigned}</div>
          <div className="stat-label">Assigned</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-value">{loading ? "—" : stats.unassigned}</div>
          <div className="stat-label">Unassigned</div>
        </div>
      </div>

      {/* Algorithm Explanation */}
      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">⚙ Greedy Algorithm</span>
          </div>
          <div className="algo-box">
            <div><span className="step">STEP 1</span> Sort subjects by credits ↓</div>
            <div className="comment">  // Higher credits = higher priority</div>
            <br />
            <div><span className="step">STEP 2</span> For each subject:</div>
            <div>  filter eligible faculty where:</div>
            <div>    expertise matches ✓</div>
            <div>    time slot is free ✓</div>
            <div>    load + credits ≤ max_load ✓</div>
            <br />
            <div><span className="step">STEP 3</span> Pick min-load faculty</div>
            <div className="comment">  // Greedy choice: least loaded wins</div>
            <br />
            <div><span className="step">STEP 4</span> If none → mark unassigned</div>
          </div>
          <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            TIME COMPLEXITY: O(n log n + n×m)
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">🗺 How to Use</span>
          </div>
          <div style={{ fontSize: 14, lineHeight: 2, color: 'var(--text-secondary)' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
              <span className="tag tag-blue">01</span>
              <span>Add faculty members with their expertise and availability</span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
              <span className="tag tag-blue">02</span>
              <span>Add subjects with credits, expertise needed, and time slot</span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', marginBottom: 10 }}>
              <span className="tag tag-green">03</span>
              <span>Click "Run Allocation" in the Allocation page</span>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span className="tag tag-green">04</span>
              <span>View results — green = assigned, yellow = unassigned</span>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">📋 Legend</span>
        </div>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--green)', display: 'inline-block' }} />
            <span style={{ color: 'var(--text-secondary)' }}>Assigned subject</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--yellow)', display: 'inline-block' }} />
            <span style={{ color: 'var(--text-secondary)' }}>Unassigned subject (no eligible faculty)</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: 2, background: 'var(--red)', display: 'inline-block' }} />
            <span style={{ color: 'var(--text-secondary)' }}>Faculty overloaded (load &gt; 80%)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
