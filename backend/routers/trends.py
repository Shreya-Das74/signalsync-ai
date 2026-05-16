from fastapi import APIRouter
from models.database import get_db

router = APIRouter()

@router.get("/sources")
def source_breakdown():
    conn = get_db()
    rows = conn.execute(
        "SELECT source, COUNT(*) as count FROM data_entries GROUP BY source"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]

@router.get("/summary")
def summary():
    conn = get_db()
    total = conn.execute("SELECT COUNT(*) as c FROM data_entries").fetchone()["c"]
    sources = conn.execute(
        "SELECT COUNT(DISTINCT source) as c FROM data_entries"
    ).fetchone()["c"]
    insights = conn.execute("SELECT COUNT(*) as c FROM insights").fetchone()["c"]
    conn.close()
    return {
        "total_entries": total,
        "unique_sources": sources,
        "insights_generated": insights,
    }
