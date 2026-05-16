import json
from fastapi import APIRouter, HTTPException
from models.database import get_db
from services.ai_service import analyze_data_for_insights
import asyncio

router = APIRouter()

@router.post("/analyze")
async def run_analysis():
    """Fetch all ingested data, send to AI, store and return insights."""
    conn = get_db()
    rows = conn.execute(
        "SELECT source, content FROM data_entries ORDER BY created_at DESC LIMIT 100"
    ).fetchall()

    if not rows:
        raise HTTPException(400, "No data ingested yet. Add data first.")

    entries = [{"source": r["source"], "content": r["content"]} for r in rows]

    try:
        result = await analyze_data_for_insights(entries)
    except Exception as e:
        raise HTTPException(500, f"AI analysis failed: {str(e)}")

    # Store insights in DB
    conn.execute("DELETE FROM insights")  # fresh analysis
    for ins in result.get("insights", []):
        conn.execute(
            """INSERT INTO insights (title, description, severity, confidence, sources)
               VALUES (?, ?, ?, ?, ?)""",
            (
                ins["title"],
                ins["description"],
                ins.get("severity", "medium"),
                ins.get("confidence", 75),
                json.dumps(ins.get("sources", [])),
            )
        )
    conn.commit()
    conn.close()
    return result

@router.get("/list")
def list_insights():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM insights ORDER BY confidence DESC"
    ).fetchall()
    conn.close()
    results = []
    for r in rows:
        d = dict(r)
        d["sources"] = json.loads(d["sources"] or "[]")
        results.append(d)
    return results

@router.get("/demo")
def demo_insights():
    """Returns hardcoded demo insights — useful for judging without live AI."""
    return {
        "insights": [
            {
                "title": "Auth Failures Spike Post-Deployment",
                "description": "Authentication-related incidents increased 43% after deployment v2.1. "
                               "Support tickets and GitHub issues both reference login timeouts "
                               "in the same 48-hour window, suggesting a shared config regression.",
                "severity": "high",
                "confidence": 91,
                "sources": ["github", "support", "slack"]
            },
            {
                "title": "Customer Churn Signal Detected",
                "description": "3 enterprise accounts show reduced engagement over 14 days. "
                               "Feedback entries mention slow response times correlating with "
                               "delayed support ticket resolution across the same team.",
                "severity": "high",
                "confidence": 84,
                "sources": ["feedback", "support", "email"]
            },
            {
                "title": "Recurring Infrastructure Failures in Auth Cluster",
                "description": "6 incidents in 30 days are concentrated in the auth-service cluster. "
                               "All preceded by memory spike alerts logged 2–4 hours before failure.",
                "severity": "medium",
                "confidence": 78,
                "sources": ["jira", "github"]
            },
            {
                "title": "Team Burnout Signal — On-Call Rotation",
                "description": "Slack messages from the backend team show increasing late-night activity "
                               "and repeated mentions of 'overloaded' and 'no capacity'. "
                               "Jira shows 40% of tickets are reassigned within 24 hours.",
                "severity": "medium",
                "confidence": 72,
                "sources": ["slack", "jira"]
            },
        ],
        "trends": [
            {"label": "Support Ticket Volume",  "direction": "up",     "summary": "38% increase in the last 2 weeks"},
            {"label": "Incident Resolution Time","direction": "up",     "summary": "MTTR increased from 2.1hr to 4.7hr"},
            {"label": "Deployment Frequency",    "direction": "stable", "summary": "2 deployments/week — consistent"},
        ]
    }
