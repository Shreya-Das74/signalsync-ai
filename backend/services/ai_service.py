import os, json, re
import httpx

ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")

async def analyze_data_for_insights(entries: list[dict]) -> dict:
    """
    Send all ingested data entries to Claude and get back
    structured insights: patterns, risks, trends.
    """
    if not entries:
        return {"insights": [], "trends": []}

    # Format entries for the prompt
    formatted = ""
    for e in entries:
        formatted += f"[{e['source'].upper()}] {e['content']}\n"

    prompt = f"""You are an enterprise operational intelligence AI.
Analyze the following data entries from various sources and identify:
1. Hidden patterns or correlations across sources
2. Operational risks or recurring issues
3. Emerging trends

Data:
{formatted}

Respond ONLY with a JSON object in this exact format (no markdown, no extra text):
{{
  "insights": [
    {{
      "title": "Short insight title",
      "description": "Detailed explanation with specific evidence from the data",
      "severity": "high|medium|low",
      "confidence": 85,
      "sources": ["source1", "source2"]
    }}
  ],
  "trends": [
    {{
      "label": "Trend name",
      "direction": "up|down|stable",
      "summary": "One sentence summary"
    }}
  ]
}}
Generate 2-4 insights and 2-3 trends based on the data provided."""

    headers = {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
    }
    body = {
        "model": "claude-sonnet-4-20250514",
        "max_tokens": 1000,
        "messages": [{"role": "user", "content": prompt}],
    }

    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(ANTHROPIC_API_URL, json=body, headers=headers)
        resp.raise_for_status()
        data = resp.json()

    raw = data["content"][0]["text"].strip()
    # Strip markdown fences if present
    raw = re.sub(r"^```json|^```|```$", "", raw, flags=re.MULTILINE).strip()
    return json.loads(raw)
