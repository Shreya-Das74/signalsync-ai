import React, { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const SEVERITY_COLOR = { high: "#EF4444", medium: "#F59E0B", low: "#10B981" };
const TREND_ICON = { up: "↑", down: "↓", stable: "→" };
const TREND_COLOR = { up: "#EF4444", down: "#10B981", stable: "#6B7280" };

export default function Dashboard() {
  const [insights, setInsights]   = useState([]);
  const [trends,   setTrends]     = useState([]);
  const [summary,  setSummary]    = useState({});
  const [sources,  setSources]    = useState([]);
  const [loading,  setLoading]    = useState(false);
  const [analyzing,setAnalyzing]  = useState(false);
  const [msg,      setMsg]        = useState("");

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [insRes, sumRes, srcRes] = await Promise.all([
        fetch(`${API}/api/insights/list`),
        fetch(`${API}/api/trends/summary`),
        fetch(`${API}/api/trends/sources`),
      ]);
      const ins = await insRes.json();
      const sum = await sumRes.json();
      const src = await srcRes.json();
      setInsights(ins);
      setSummary(sum);
      setSources(src);
    } catch { setMsg("Could not reach backend. Using demo data."); loadDemo(); }
    setLoading(false);
  }

  async function loadDemo() {
    try {
      const res = await fetch(`${API}/api/insights/demo`);
      const data = await res.json();
      setInsights(data.insights);
      setTrends(data.trends);
    } catch { console.error("Demo load failed"); }
  }

  async function runAnalysis() {
    setAnalyzing(true);
    setMsg("");
    try {
      const res = await fetch(`${API}/api/insights/analyze`, { method: "POST" });
      const data = await res.json();
      if (data.insights) {
        setInsights(data.insights);
        setTrends(data.trends || []);
        setMsg(`✅ Analysis complete — ${data.insights.length} insights found.`);
        loadAll();
      } else {
        setMsg(`❌ ${data.detail || "Analysis failed"}`);
      }
    } catch { setMsg("❌ Could not connect to backend."); }
    setAnalyzing(false);
  }

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Operational Intelligence Dashboard</h1>
          <p className="page-sub">AI-discovered patterns across your enterprise data</p>
        </div>
        <button className="btn-primary" onClick={runAnalysis} disabled={analyzing}>
          {analyzing ? "⏳ Analyzing..." : "⚡ Run AI Analysis"}
        </button>
      </div>

      {msg && <div className="msg-bar">{msg}</div>}

      {/* Stats row */}
      <div className="stats-row">
        {[
          { label: "Data Entries", value: summary.total_entries || insights.length || 0 },
          { label: "Sources Connected", value: summary.unique_sources || sources.length || 0 },
          { label: "Insights Generated", value: summary.insights_generated || insights.length || 0 },
          { label: "High Severity", value: insights.filter(i => i.severity === "high").length },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="stat-num">{s.value}</div>
            <div className="stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        {/* Insights */}
        <div className="col-wide">
          <h2 className="section-title">AI-Generated Insights</h2>
          {loading && <p className="muted">Loading...</p>}
          {!loading && insights.length === 0 && (
            <div className="empty-state">
              <p>No insights yet.</p>
              <p className="muted">Add data in the <b>Add Data</b> tab, then click <b>Run AI Analysis</b>.</p>
              <button className="btn-outline" onClick={loadDemo}>Load Demo Insights</button>
            </div>
          )}
          {insights.map((ins, i) => (
            <div className="insight-card" key={i}>
              <div className="insight-top">
                <span
                  className="severity-badge"
                  style={{ background: SEVERITY_COLOR[ins.severity] + "22",
                           color: SEVERITY_COLOR[ins.severity],
                           border: `1px solid ${SEVERITY_COLOR[ins.severity]}` }}
                >
                  {ins.severity?.toUpperCase()}
                </span>
                <span className="confidence">
                  Confidence: <b>{ins.confidence}%</b>
                </span>
              </div>
              <h3 className="insight-title">{ins.title}</h3>
              <p className="insight-desc">{ins.description}</p>
              {ins.sources?.length > 0 && (
                <div className="source-tags">
                  {ins.sources.map(s => (
                    <span className="source-tag" key={s}>{s}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Trends + Sources */}
        <div className="col-narrow">
          {trends.length > 0 && (
            <>
              <h2 className="section-title">Trends</h2>
              {trends.map((t, i) => (
                <div className="trend-card" key={i}>
                  <span className="trend-icon"
                    style={{ color: TREND_COLOR[t.direction] }}>
                    {TREND_ICON[t.direction]}
                  </span>
                  <div>
                    <div className="trend-label">{t.label}</div>
                    <div className="trend-summary">{t.summary}</div>
                  </div>
                </div>
              ))}
            </>
          )}

          {sources.length > 0 && (
            <>
              <h2 className="section-title" style={{marginTop:"20px"}}>Data Sources</h2>
              {sources.map(s => (
                <div className="source-row" key={s.source}>
                  <span className="source-name">{s.source}</span>
                  <span className="source-count">{s.count} entries</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
