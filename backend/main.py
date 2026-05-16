from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import ingest, insights, trends

app = FastAPI(title="SignalSync AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingest.router,   prefix="/api/ingest",   tags=["Ingest"])
app.include_router(insights.router, prefix="/api/insights", tags=["Insights"])
app.include_router(trends.router,   prefix="/api/trends",   tags=["Trends"])

@app.get("/")
def root():
    return {"status": "SignalSync AI is running"}