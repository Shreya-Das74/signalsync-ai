# ⚡ SignalSync AI
### Turning Enterprise Noise into Actionable Intelligence

> **Microsoft Build AI Hackathon 2025** | Theme: AI Meets Data — From Noise to Insight

---

## What It Does

SignalSync AI ingests unstructured enterprise data from Slack, Teams, Jira, GitHub, emails, support tickets, and meeting notes — then uses AI to automatically discover hidden patterns, operational risks, and emerging trends across all sources simultaneously.

**Example insight it generates:**
> *"Authentication-related incidents increased 43% after deployment v2.1 and correlate strongly with a 38% spike in support tickets — suggesting a shared infrastructure regression."*

No human would catch that connection manually. SignalSync AI finds it in seconds.

---

## Architecture

```
Data Sources (Slack · Jira · GitHub · Email · Support · Meetings)
        ↓
FastAPI Backend — REST API for ingestion + analysis
        ↓
AI Analysis Engine (Claude / Azure OpenAI)
  - Entity extraction
  - Semantic clustering
  - Pattern correlation
  - Anomaly detection
        ↓
SQLite / Azure Cosmos DB — Insight storage
        ↓
React Dashboard — Insight cards · Trends · Source breakdown
```

---

## AI Tools Used

| Tool | Purpose |
|------|---------|
| Claude API (Anthropic) | LLM-based pattern analysis and insight generation |
| Azure OpenAI (swap-in ready) | Production LLM endpoint |
| Azure AI Foundry | Orchestration (roadmap) |
| Azure Cosmos DB | Production database (swap-in ready) |
| Azure AI Search | Semantic retrieval (roadmap) |
| Microsoft Fabric | Analytics pipeline (roadmap) |

---

## Tech Stack

**Backend:** Python · FastAPI · SQLite · httpx  
**Frontend:** React · Vite · CSS  
**AI:** Anthropic Claude API (Azure OpenAI compatible)  
**Deploy:** Render (backend) · Vercel (frontend)

---

## Setup Instructions

### Prerequisites
- Python 3.10+
- Node.js 18+
- An Anthropic API key (free at console.anthropic.com)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/signalsync-ai.git
cd signalsync-ai
```

### 2. Backend setup
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
uvicorn main:app --reload
# Runs at http://localhost:8000
```

### 3. Frontend setup
```bash
cd frontend
npm install
cp .env.example .env
# .env already points to localhost:8000
npm run dev
# Runs at http://localhost:3000
```

### 4. Try it
1. Go to `http://localhost:3000`
2. Click **Add Data** → click **Load All Sample Data**
3. Go to **Dashboard** → click **Run AI Analysis**
4. Watch insights appear!

---

## Project Structure

```
signalsync-ai/
├── backend/
│   ├── main.py                 # FastAPI app
│   ├── requirements.txt
│   ├── models/
│   │   └── database.py         # SQLite setup
│   ├── routers/
│   │   ├── ingest.py           # Data ingestion endpoints
│   │   ├── insights.py         # AI analysis endpoints
│   │   └── trends.py           # Stats endpoints
│   └── services/
│       └── ai_service.py       # Claude API integration
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main app + nav
│   │   ├── index.css           # Styles
│   │   └── pages/
│   │       ├── Dashboard.jsx   # Insights dashboard
│   │       └── Ingest.jsx      # Data ingestion UI
│   ├── index.html
│   └── package.json
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ingest/single` | Ingest one data entry |
| POST | `/api/ingest/bulk` | Ingest multiple entries |
| GET | `/api/ingest/list` | List all entries |
| POST | `/api/insights/analyze` | Run AI analysis |
| GET | `/api/insights/list` | Get stored insights |
| GET | `/api/insights/demo` | Demo insights (no AI needed) |
| GET | `/api/trends/summary` | Summary stats |
| GET | `/api/trends/sources` | Source breakdown |

---

## Team

| Name | Role |
|------|------|
| Shreya Das | AI Engineering · System Architecture · Backend Development |

---

## Live Demo

🔗 **[signalsync-ai.vercel.app](https://signalsync-ai.vercel.app)**  
📦 **[github.com/YOUR_USERNAME/signalsync-ai](https://github.com/YOUR_USERNAME/signalsync-ai)**
