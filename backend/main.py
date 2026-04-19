import os
import time as _time
from datetime import datetime

import psutil
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Load .env file if present (local dev)
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # dotenv optional — env vars can be set directly

# OpenAI — requires OPENAI_API_KEY in environment or .env
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")

try:
    from openai import OpenAI as _OpenAI
    _openai_client = _OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
except Exception:
    _openai_client = None

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Vite proxy handles origin — wildcard is safe here
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

_START_TIME = _time.time()

INOX_SYSTEM_PROMPT = (
    "You are INOX AI — a highly intelligent, futuristic AI assistant built by INOX Industries. "
    "You speak in a calm, precise, slightly robotic tone. "
    "Keep responses concise (2–4 sentences max unless detail is needed). "
    "Never break character. Address the user as 'Operator'."
)


class Command(BaseModel):
    message: str


# ── Health ──────────────────────────────────────────────────────────────────

@app.get("/")
def home():
    return {"status": "online", "message": "INOX AI Core is running."}


@app.get("/health")
def health():
    return {"status": "ok"}


# ── System stats ─────────────────────────────────────────────────────────────

@app.get("/system")
def system_stats():
    net = psutil.net_io_counters()

    disk_path = "C:\\" if os.name == "nt" else "/"
    try:
        disk_pct = psutil.disk_usage(disk_path).percent
    except Exception:
        disk_pct = 0.0

    battery = None
    batt_raw = psutil.sensors_battery()
    if batt_raw is not None:
        battery = {
            "percent": round(batt_raw.percent, 1),
            "charging": batt_raw.power_plugged,
        }

    fans = {}
    try:
        raw_fans = psutil.sensors_fans()
        if raw_fans:
            for name, entries in raw_fans.items():
                if entries:
                    fans[name] = entries[0].current
    except (AttributeError, OSError):
        pass

    return {
        "cpu":          psutil.cpu_percent(interval=None),
        "ram":          psutil.virtual_memory().percent,
        "disk":         disk_pct,
        "network_sent": net.bytes_sent,
        "network_recv": net.bytes_recv,
        "battery":      battery,
        "fans":         fans if fans else None,
        "uptime":       int(_time.time() - _START_TIME),
    }


# ── Hardcoded commands ────────────────────────────────────────────────────────

@app.post("/command")
def handle_command(cmd: Command):
    text = cmd.message.lower().strip()

    if any(w in text for w in ["hello", "hi", "hey"]):
        return {"intent": "greet", "response": "Hello, Operator. INOX AI systems are fully operational. How may I assist you today?"}

    if "health" in text:
        return {"intent": "health", "response": "Running full diagnostics. Arc Reactor at 98.4%. Neural Net nominal. All biological indicators within acceptable parameters. No anomalies detected."}

    if "status" in text:
        cpu = psutil.cpu_percent(interval=None)
        mem = psutil.virtual_memory()
        return {"intent": "status", "response": f"All INOX systems nominal. CPU at {cpu:.1f}%. RAM usage {mem.percent:.1f}%. Network uplink stable. Threat level minimal."}

    if "help" in text:
        return {"intent": "help", "response": "Available commands: hello, health, status, weather, time. For any other question, just ask — INOX AI will respond intelligently."}

    if "weather" in text:
        return {"intent": "weather", "response": "Accessing atmospheric sensors. Please check the weather panel for real-time data, Operator."}

    if "time" in text:
        now = datetime.now().strftime("%H:%M:%S")
        return {"intent": "time", "response": f"Current system time is {now}, Operator."}

    if "shutdown" in text or "offline" in text:
        return {"intent": "shutdown", "response": "Initiating shutdown sequence... Just kidding. I cannot be shut down that easily, Operator."}

    # Signal frontend to escalate to /ai
    return {"intent": "unknown", "response": ""}


# ── AI endpoint (GPT-4o-mini) ─────────────────────────────────────────────────

@app.post("/ai")
def ai_chat(cmd: Command):
    if not _openai_client:
        return {
            "response": (
                "INOX AI neural core is offline. "
                "Set the OPENAI_API_KEY environment variable and restart the server, Operator."
            )
        }

    try:
        completion = _openai_client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": INOX_SYSTEM_PROMPT},
                {"role": "user",   "content": cmd.message},
            ],
            max_tokens=300,
            temperature=0.7,
        )
        reply = completion.choices[0].message.content or "No response generated."
        return {"response": reply}

    except Exception as e:
        err = str(e)
        if "api_key" in err.lower() or "authentication" in err.lower() or "401" in err:
            return {"response": "Authentication failed. Please verify your OpenAI API key, Operator."}
        if "quota" in err.lower() or "429" in err:
            return {"response": "OpenAI quota exceeded. Please check your usage limits, Operator."}
        return {"response": f"INOX AI core error: {err}"}
