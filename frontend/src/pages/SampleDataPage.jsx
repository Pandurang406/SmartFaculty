// src/pages/SampleDataPage.jsx
// Lets users load pre-built sample data with one click for testing

import { useState } from "react";
import { facultyAPI, subjectAPI, allocationAPI } from "../services/api";

// ── SAMPLE FACULTY DATA ──────────────────────────────────────────────────────
// 5 faculty with diverse expertise and availability
const SAMPLE_FACULTY = [
  {
    name: "Dr. Priya Sharma",
    max_load: 12,
    expertise: ["Mathematics", "Statistics"],
    availability: ["Mon-9AM", "Tue-11AM", "Wed-2PM", "Thu-9AM", "Fri-11AM"],
  },
  {
    name: "Prof. Rahul Mehta",
    max_load: 10,
    expertise: ["Computer Science", "Data Structures", "Algorithms"],
    availability: ["Mon-11AM", "Tue-9AM", "Wed-9AM", "Thu-11AM", "Fri-9AM"],
  },
  {
    name: "Dr. Anita Desai",
    max_load: 14,
    expertise: ["Machine Learning", "Statistics", "Database"],
    availability: ["Mon-2PM", "Tue-2PM", "Wed-11AM", "Thu-2PM", "Fri-2PM"],
  },
  {
    name: "Prof. Vikram Nair",
    max_load: 8,
    expertise: ["Physics", "Electronics", "Circuits"],
    availability: ["Mon-4PM", "Tue-4PM", "Wed-4PM", "Thu-4PM"],
  },
  {
    name: "Dr. Meera Iyer",
    max_load: 12,
    expertise: ["Database", "Networks", "Operating Systems"],
    availability: ["Mon-9AM", "Tue-11AM", "Wed-9AM", "Thu-9AM", "Fri-4PM"],
  },
];

// ── SAMPLE SUBJECT DATA ──────────────────────────────────────────────────────
// 8 subjects with varying credits (priority), expertise needs, and time slots
const SAMPLE_SUBJECTS = [
  {
    name: "Advanced Machine Learning",
    credits: 5,
    required_expertise: "Machine Learning",
    time_slot: "Mon-2PM",
  },
  {
    name: "Data Structures & Algorithms",
    credits: 4,
    required_expertise: "Data Structures",
    time_slot: "Tue-9AM",
  },
  {
    name: "Database Management Systems",
    credits: 4,
    required_expertise: "Database",
    time_slot: "Wed-9AM",
  },
  {
    name: "Probability & Statistics",
    credits: 3,
    required_expertise: "Statistics",
    time_slot: "Mon-9AM",
  },
  {
    name: "Digital Electronics",
    credits: 3,
    required_expertise: "Electronics",
    time_slot: "Mon-4PM",
  },
  {
    name: "Computer Networks",
    credits: 3,
    required_expertise: "Networks",
    time_slot: "Thu-9AM",
  },
  {
    name: "Calculus II",
    credits: 2,
    required_expertise: "Mathematics",
    time_slot: "Tue-11AM",
  },
  {
    name: "Quantum Physics",  // Will be unassigned — no faculty has this expertise
    credits: 4,
    required_expertise: "Physics",
    time_slot: "Fri-9AM",
  },
];

export default function SampleDataPage() {
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [log, setLog] = useState([]);

  const addLog = (msg, type = "info") => {
    setLog((prev) => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);
  };

  const loadSampleData = async () => {
    setStatus("loading");
    setLog([]);

    try {
      // Step 1: Clear existing data
      addLog("Clearing existing faculty and subjects...", "info");
      await facultyAPI.deleteAll();
      await subjectAPI.deleteAll();
      await allocationAPI.reset();
      addLog("✓ Cleared existing data", "success");

      // Step 2: Add all sample faculty
      addLog("Adding 5 faculty members...", "info");
      for (const f of SAMPLE_FACULTY) {
        await facultyAPI.create(f);
        addLog(`  ✓ Added faculty: ${f.name}`, "success");
      }

      // Step 3: Add all sample subjects
      addLog("Adding 8 subjects...", "info");
      for (const s of SAMPLE_SUBJECTS) {
        await subjectAPI.create(s);
        addLog(`  ✓ Added subject: ${s.name} (${s.credits} credits)`, "success");
      }

      addLog("✅ Sample data loaded! Now go to Allocation and click 'Run Allocation'.", "done");
      setStatus("done");
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      addLog(`✗ Error: ${msg}`, "error");
      setStatus("error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>SAMPLE DATA</h1>
        <p>Load pre-built test data to quickly see the algorithm in action</p>
      </div>

      {/* Preview tables */}
      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">👨‍🏫 Sample Faculty (5)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Expertise</th><th>Max Load</th></tr>
              </thead>
              <tbody>
                {SAMPLE_FACULTY.map((f, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 13, fontWeight: 600 }}>{f.name}</td>
                    <td>{f.expertise.map(e => <span key={e} className="tag tag-blue" style={{ fontSize: 10 }}>{e}</span>)}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{f.max_load} cr</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">📚 Sample Subjects (8)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Subject</th><th>Credits</th><th>Expertise Needed</th></tr>
              </thead>
              <tbody>
                {SAMPLE_SUBJECTS.sort((a, b) => b.credits - a.credits).map((s, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</td>
                    <td><span className="tag tag-blue">{s.credits}</span></td>
                    <td><span className="tag tag-gray" style={{ fontSize: 10 }}>{s.required_expertise}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Expected output preview */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">🎯 Expected Algorithm Output</span>
        </div>
        <div className="algo-box">
          <div><span className="step">PRIORITY ORDER</span> (sorted by credits ↓)</div>
          <div>  1. Advanced Machine Learning (5 cr) → Dr. Anita Desai [ML expert, Mon-2PM free]</div>
          <div>  2. Data Structures & Algorithms (4 cr) → Prof. Rahul Mehta [CS expert, Tue-9AM free]</div>
          <div>  3. Database Mgmt Systems (4 cr) → Dr. Meera Iyer [DB expert, Wed-9AM free]</div>
          <div>  4. Quantum Physics (4 cr) → <span style={{color: 'var(--yellow)'}}>UNASSIGNED</span> (Prof. Nair has Physics but not free Fri-9AM)</div>
          <div>  5. Probability & Statistics (3 cr) → Dr. Priya Sharma [Stats expert, Mon-9AM free]</div>
          <div>  6. Digital Electronics (3 cr) → Prof. Vikram Nair [Electronics expert, Mon-4PM free]</div>
          <div>  7. Computer Networks (3 cr) → Dr. Meera Iyer [Networks expert, Thu-9AM free]</div>
          <div>  8. Calculus II (2 cr) → Dr. Priya Sharma [Math expert, Tue-11AM free]</div>
        </div>
      </div>

      {/* Load button */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">⚡ Load Sample Data</span>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
          This will <strong style={{color: 'var(--red)'}}>clear all existing data</strong> and replace it with
          the sample dataset above. Then go to the Allocation page and click "Run Allocation".
        </p>
        <button
          className="btn btn-success"
          onClick={loadSampleData}
          disabled={status === "loading"}
        >
          {status === "loading" ? <><span className="spinner" /> Loading...</> : "⚡ Load Sample Data & Clear Existing"}
        </button>

        {/* Activity log */}
        {log.length > 0 && (
          <div style={{
            marginTop: 20,
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius)',
            padding: 16,
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            lineHeight: 2,
          }}>
            {log.map((entry, i) => (
              <div key={i} style={{
                color: entry.type === "success" ? "var(--green)"
                  : entry.type === "error" ? "var(--red)"
                  : entry.type === "done" ? "var(--accent)"
                  : "var(--text-secondary)"
              }}>
                <span style={{ color: 'var(--text-muted)', marginRight: 8 }}>[{entry.time}]</span>
                {entry.msg}
              </div>
            ))}
          </div>
        )}

        {status === "done" && (
          <div className="alert alert-success" style={{ marginTop: 16 }}>
            <span>✓</span>
            Sample data loaded! Go to the <strong>Allocation</strong> page and click <strong>"Run Allocation"</strong> to see the greedy algorithm in action.
          </div>
        )}
      </div>
    </div>
  );
}
