// src/App.jsx
// Root component — provides the sidebar layout and page routing
// Uses React state (not react-router) for simplicity

import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import FacultyPage from "./pages/FacultyPage";
import SubjectsPage from "./pages/SubjectsPage";
import AllocationPage from "./pages/AllocationPage";
import SampleDataPage from "./pages/SampleDataPage";

// Navigation items — each has an id, label, icon, and which component to render
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "⬡", component: Dashboard },
  { id: "faculty", label: "Faculty", icon: "👨‍🏫", component: FacultyPage },
  { id: "subjects", label: "Subjects", icon: "📚", component: SubjectsPage },
  { id: "allocation", label: "Allocation", icon: "⚡", component: AllocationPage },
  { id: "sample", label: "Sample Data", icon: "🎯", component: SampleDataPage },
];

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");

  // Find the currently active page component
  const ActiveComponent = NAV_ITEMS.find((n) => n.id === activePage)?.component || Dashboard;

  return (
    <div className="app-container">
      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">⬡</div>
          <h2>Smart Faculty<br />Workload System</h2>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="storage-badge">Greedy Algorithm</div>
          <div className="storage-badge" style={{ marginTop: 2, color: 'var(--accent)' }}>O(n log n)</div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main className="main-content">
        <ActiveComponent />
      </main>
    </div>
  );
}
