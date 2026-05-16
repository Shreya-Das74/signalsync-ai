import React, { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const SOURCES = ["slack","teams","jira","github","email","support","meeting","feedback"];

const SAMPLE_DATA = {
  slack:    "Backend team is overwhelmed again. Three people out sick and we still have to ship by Friday. The auth service is throwing 500s intermittently.",
  teams:    "Meeting notes: Discussed the deployment issue from Tuesday. Auth timeouts affecting 15% of enterprise users. Root cause still unknown.",
  jira:     "BUG-4821: Login failures reported by 3 enterprise clients post v2.1 deployment. Priority: HIGH. Assigned to backend team.",
  github:   "PR #342 merged: hotfix for auth timeout. Related to config change in v2.1. Memory leak identified in auth-service container.",
  email:    "From: enterprise-client@acmecorp.com — We've been experiencing login issues for 2 days. Our team cannot access the platform. This is urgent.",
  support:  "Ticket #8821: User unable to login since Tuesday. Ticket #8834: Same login issue, different enterprise account. Ticket #8850: Third enterprise login failure this week.",
  meeting:  "Sprint retrospective: team flagged that on-call rotation is unsustainable. 4 P1 incidents in 2 weeks. Authentication issues keep recurring.",
  feedback: "App feedback: Login is broken again. Very frustrated. We pay for enterprise plan and this keeps happening. Considering switching vendors.",
};

export default function Ingest() {
  const [source,   setSource]   = useState("slack");
  const [content,  setContent]  = useState("");
  const [entries,  setEntries]  = useState([]);
  const [msg,      setMsg]      = useState("");
  const [loading,  setLoading]  = useState(false);

  useEffect(() => { loadEntries(); }, []);

  async function loadEntries() {
    try {
      const res = await fetch(`${API}/api/ingest/list`);
      const data = await res.json();
      setEntries(data);
    } catch { /* offline */ }
  }

  function fillSample() {
    setContent(SAMPLE_DATA[source] || "");
  }

  async function submit() {
    if (!content.trim()) { setMsg("⚠️ Please enter some content."); return; }
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch(`${API}/api/ingest/single`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source, content }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setMsg("✅ Data ingested successfully!");
        setContent("");
        loadEntries();
      } else {
        setMsg(`❌ ${data.detail}`);
      }
    } catch { setMsg("❌ Could not connect to backend."); }
    setLoading(false);
  }

  async function loadAllSamples() {
    setLoading(true);
    setMsg("");
    const entries = SOURCES.map(s => ({ source: s, content: SAMPLE_DATA[s] }));
    try {
      const res = await fetch(`${API}/api/ingest/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setMsg(`✅ Loaded ${data.count} sample entries! Now go run AI Analysis.`);
        loadEntries();
      }
    } catch { setMsg("❌ Could not connect to backend."); }
    setLoading(false);
  }

  async function clearAll() {
    await fetch(`${API}/api/ingest/clear`, { method: "DELETE" });
    setEntries([]);
    setMsg("🗑️ All entries cleared.");
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Add Data</h1>
          <p className="page-sub">Ingest data from any enterprise source</p>
        </div>
        <button className="btn-outline" onClick={loadAllSamples} disabled={loading}>
          🚀 Load All Sample Data
        </button>
      </div>

      {msg && <div className="msg-bar">{msg}</div>}

      <div className="two-col">
        <div className="col-wide">
          <div className="card">
            <h2 className="card-title">Add a Data Entry</h2>

            <label className="form-label">Source</label>
            <div className="source-grid">
              {SOURCES.map(s => (
                <button
                  key={s}
                  className={`source-btn ${source === s ? "active" : ""}`}
                  onClick={() => { setSource(s); setContent(""); }}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="form-row">
              <label className="form-label">Content</label>
              <button className="btn-ghost" onClick={fillSample}>Fill sample</button>
            </div>
            <textarea
              className="textarea"
              rows={6}
              placeholder={`Paste a ${source} message, ticket, note, or email here...`}
              value={content}
              onChange={e => setContent(e.target.value)}
            />

            <button className="btn-primary full-width" onClick={submit} disabled={loading}>
              {loading ? "Ingesting..." : "⚡ Ingest Data"}
            </button>
          </div>
        </div>

        <div className="col-narrow">
          <div className="card">
            <div className="card-header-row">
              <h2 className="card-title">Ingested Entries ({entries.length})</h2>
              {entries.length > 0 &&
                <button className="btn-ghost danger" onClick={clearAll}>Clear all</button>}
            </div>
            {entries.length === 0
              ? <p className="muted">No data yet. Add some above or load sample data.</p>
              : entries.slice(0,15).map(e => (
                  <div className="entry-row" key={e.id}>
                    <span className="source-tag">{e.source}</span>
                    <span className="entry-preview">{e.content.substring(0, 60)}...</span>
                  </div>
                ))
            }
          </div>
        </div>
      </div>
    </div>
  );
}
