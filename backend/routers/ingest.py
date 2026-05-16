from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from models.database import get_db

router = APIRouter()

VALID_SOURCES = ["slack", "teams", "jira", "github", "email", "support", "meeting", "feedback"]

class DataEntry(BaseModel):
    source: str
    content: str

class BulkIngest(BaseModel):
    entries: list[DataEntry]

@router.post("/single")
def ingest_single(entry: DataEntry):
    if entry.source.lower() not in VALID_SOURCES:
        raise HTTPException(400, f"Invalid source. Valid: {VALID_SOURCES}")
    
    conn = get_db()
    conn.execute(
        "INSERT INTO data_entries (source, content) VALUES (?, ?)",
        (entry.source.lower(), entry.content.strip())
    )
    conn.commit()
    conn.close()
    return {"status": "ok", "message": "Data ingested successfully"}

@router.post("/bulk")
def ingest_bulk(payload: BulkIngest):
    conn = get_db()
    for e in payload.entries:
        conn.execute(
            "INSERT INTO data_entries (source, content) VALUES (?, ?)",
            (e.source.lower(), e.content.strip())
        )
    conn.commit()
    conn.close()
    return {"status": "ok", "count": len(payload.entries)}

@router.get("/list")
def list_entries():
    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM data_entries ORDER BY created_at DESC LIMIT 50"
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]

@router.delete("/clear")
def clear_entries():
    conn = get_db()
    conn.execute("DELETE FROM data_entries")
    conn.commit()
    conn.close()
    return {"status": "ok", "message": "All entries cleared"}
