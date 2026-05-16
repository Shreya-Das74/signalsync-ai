import React, { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Ingest from "./pages/Ingest";
import "./index.css";

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <span className="brand-icon">⚡</span>
          <span className="brand-name">SignalSync <span className="brand-ai">AI</span></span>
        </div>
        <div className="nav-links">
          <button
            className={`nav-btn ${page === "dashboard" ? "active" : ""}`}
            onClick={() => setPage("dashboard")}
          >Dashboard</button>
          <button
            className={`nav-btn ${page === "ingest" ? "active" : ""}`}
            onClick={() => setPage("ingest")}
          >Add Data</button>
        </div>
        <div className="nav-badge">Microsoft Build AI 2025</div>
      </nav>

      <main className="main-content">
        {page === "dashboard" && <Dashboard />}
        {page === "ingest"    && <Ingest />}
      </main>
    </div>
  );
}
