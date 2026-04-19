import { useState, useCallback, useEffect, useRef } from "react";
import { speak } from "./useVoice";

const BASE = "/api";
const PING_INTERVAL = 5000;
const FETCH_TIMEOUT = 4000;

export type SystemState = "IDLE" | "PROCESSING" | "RESPONDING" | "ANALYZING";

// Reliable fetch with timeout — AbortSignal.timeout() is not universally supported
function fetchWithTimeout(url: string, options: RequestInit = {}, ms = FETCH_TIMEOUT): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  return fetch(url, { ...options, signal: controller.signal }).finally(() => clearTimeout(id));
}

export function useBackend() {
  const [response, setResponse]       = useState("");
  const [error, setError]             = useState("");
  const [loading, setLoading]         = useState(false);
  const [online, setOnline]           = useState<boolean | null>(null);
  const [systemState, setSystemState] = useState<SystemState>("IDLE");

  // Track whether we've announced "online" via voice yet
  const wasOnline = useRef<boolean | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const ping = useCallback(async () => {
    try {
      const res = await fetchWithTimeout(`${BASE}/health`, {}, 4000);
      const data = await res.json();
      const isOk = res.ok && data?.status === "ok";
      setOnline(isOk);

      // Speak once when backend first comes online
      if (isOk && wasOnline.current !== true) {
        speak("INOX Core Online.");
      }
      wasOnline.current = isOk;
    } catch {
      setOnline(false);
      wasOnline.current = false;
    }
  }, []);

  // Ping on mount + every 5 s
  useEffect(() => {
    ping();
    intervalRef.current = setInterval(ping, PING_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [ping]);

  const sendCommand = useCallback(async (cmd: string) => {
    if (!cmd.trim()) { setError("Please enter a command."); return; }

    setLoading(true);
    setError("");
    setResponse("");
    setSystemState("PROCESSING");

    try {
      // Step 1 — try hardcoded /command first
      const cmdRes = await fetchWithTimeout(
        `${BASE}/command`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: cmd }),
        },
        8000
      );

      if (!cmdRes.ok) throw new Error(`Server error ${cmdRes.status}`);
      const cmdData = await cmdRes.json();

      // Step 2 — if unknown intent, escalate to AI
      if (cmdData.intent === "unknown" || !cmdData.response) {
        setSystemState("ANALYZING");
        const aiRes = await fetchWithTimeout(
          `${BASE}/ai`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: cmd }),
          },
          20000  // AI can take longer
        );
        if (!aiRes.ok) throw new Error(`AI server error ${aiRes.status}`);
        const aiData = await aiRes.json();
        if (typeof aiData.response === "string") {
          setSystemState("RESPONDING");
          setResponse(aiData.response);
          setError("");
          setOnline(true);
          wasOnline.current = true;
          speak(aiData.response);
          const delay = Math.max(3000, aiData.response.length * 50);
          setTimeout(() => setSystemState("IDLE"), delay);
        } else {
          throw new Error("Invalid AI response format");
        }
      } else {
        // Known command — use its response directly
        if (typeof cmdData.response === "string") {
          setSystemState("RESPONDING");
          setResponse(cmdData.response);
          setError("");
          setOnline(true);
          wasOnline.current = true;
          speak(cmdData.response);
          const delay = Math.max(3000, cmdData.response.length * 55);
          setTimeout(() => setSystemState("IDLE"), delay);
        } else {
          throw new Error("Invalid response format");
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown error";
      const isOffline =
        msg.includes("fetch") ||
        msg.includes("Failed") ||
        msg.includes("abort") ||
        msg.includes("network") ||
        msg.includes("NetworkError");

      setError(
        isOffline
          ? "Backend offline — run: uvicorn main:app --reload"
          : `Error: ${msg}`
      );
      setResponse("");
      setSystemState("IDLE");
      if (isOffline) {
        setOnline(false);
        wasOnline.current = false;
      }
    } finally {
      setLoading(false);
    }
  }, []);

  return { response, error, loading, online, systemState, sendCommand, ping };
}
