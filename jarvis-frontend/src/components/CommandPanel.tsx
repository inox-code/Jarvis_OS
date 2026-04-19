import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TypewriterText, BlinkCursor } from "./TypewriterText";
import type { SystemState } from "../hooks/useBackend";

interface Props {
  response: string;
  error: string;
  loading: boolean;
  online: boolean | null;
  systemState: SystemState;
  onSend: (cmd: string) => void;
}

const STATE_COLOR: Record<SystemState, string> = {
  IDLE:       "#7efcff",
  PROCESSING: "#f0c040",
  ANALYZING:  "#bf7fff",
  RESPONDING: "#00ffaa",
};

const STATE_LABEL: Record<SystemState, string> = {
  IDLE:       "● IDLE",
  PROCESSING: "◈ PROCESSING",
  ANALYZING:  "◉ ANALYZING",
  RESPONDING: "▶ RESPONDING",
};

export default function CommandPanel({ response, error, loading, online, systemState, onSend }: Props) {
  const [input, setInput]       = useState("");
  const [listening, setListening] = useState(false);
  const [history, setHistory]   = useState<string[]>([]);
  const [histIdx, setHistIdx]   = useState(-1);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const inputRef       = useRef<HTMLInputElement>(null);

  // Speech recognition setup
  useEffect(() => {
    const SR = window.SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.continuous = false;
    r.interimResults = false;
    r.lang = "en-US";
    r.onstart  = () => setListening(true);
    r.onend    = () => setListening(false);
    r.onerror  = () => setListening(false);
    r.onresult = (e: SpeechRecognitionEvent) => {
      const t = e.results[0][0].transcript;
      setInput(t);
      handleSendDirect(t);
    };
    recognitionRef.current = r;
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSendDirect = useCallback((cmd: string) => {
    if (!cmd.trim() || !online) return;
    setHistory(h => [cmd, ...h.slice(0, 49)]);
    setHistIdx(-1);
    setInput("");
    onSend(cmd);
  }, [online, onSend]);

  const handleSend = () => handleSendDirect(input);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { handleSend(); return; }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(next);
      setInput(history[next] ?? "");
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = Math.max(histIdx - 1, -1);
      setHistIdx(next);
      setInput(next === -1 ? "" : history[next]);
    }
  };

  const corner = (top: boolean, left: boolean): React.CSSProperties => ({
    position: "absolute",
    width: 16, height: 16,
    top: top ? 0 : "auto", bottom: top ? "auto" : 0,
    left: left ? 0 : "auto", right: left ? "auto" : 0,
    borderTop:    top  ? "2px solid rgba(0,255,255,0.45)" : undefined,
    borderBottom: !top ? "2px solid rgba(0,255,255,0.45)" : undefined,
    borderLeft:   left  ? "2px solid rgba(0,255,255,0.45)" : undefined,
    borderRight:  !left ? "2px solid rgba(0,255,255,0.45)" : undefined,
  });

  const stateColor = STATE_COLOR[systemState];
  const isDisabled = loading || online === false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5 }}
      style={{ display: "flex", flexDirection: "column", gap: "16px" }}
    >
      {/* ── Response terminal ── */}
      <div
        className="glass-card glow-border"
        style={{ padding: "24px", borderRadius: "20px", minHeight: "230px", position: "relative", overflow: "hidden" }}
      >
        <div style={corner(true, true)} />
        <div style={corner(true, false)} />
        <div style={corner(false, true)} />
        <div style={corner(false, false)} />

        {/* Header row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <motion.div
              animate={{ rotate: loading ? 360 : 0 }}
              transition={{ duration: 1.2, repeat: loading ? Infinity : 0, ease: "linear" }}
              style={{
                width: 11, height: 11,
                border: `1px solid ${systemState === "ANALYZING" ? "#bf7fff" : "#00ffff"}`,
                borderTopColor: "transparent",
                borderRadius: "50%",
              }}
            />
            <span style={{ fontSize: "10px", letterSpacing: "3px", color: "#7efcff" }}>INOX AI — RESPONSE TERMINAL</span>
          </div>

          {/* System state badge */}
          <motion.div
            animate={{ opacity: systemState === "PROCESSING" ? [1, 0.4, 1] : 1 }}
            transition={{ duration: 0.7, repeat: systemState === "PROCESSING" ? Infinity : 0 }}
            style={{
              fontSize: "9px", letterSpacing: "2px", color: stateColor,
              padding: "3px 10px", borderRadius: "20px",
              border: `1px solid ${stateColor}44`,
              background: `${stateColor}11`,
            }}
          >
            {STATE_LABEL[systemState]}
          </motion.div>
        </div>

        {/* Offline banner */}
        <AnimatePresence>
          {online === false && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              style={{
                marginBottom: "14px", padding: "10px 14px", borderRadius: "10px",
                border: "1px solid rgba(255,85,85,0.35)", background: "rgba(255,50,50,0.08)",
                fontSize: "11px", color: "#ff8888", letterSpacing: "1px",
                display: "flex", alignItems: "center", gap: "8px",
              }}
            >
              <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1, repeat: Infinity }}>⚠</motion.span>
              BACKEND OFFLINE — start: <code style={{ color: "#ffaaaa", fontSize: "10px" }}>uvicorn main:app --reload</code>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Response content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={response + error + String(loading)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            style={{ fontSize: "14px", lineHeight: 1.9, minHeight: "80px" }}
          >
            {error ? (
              <span style={{ color: "#ff6b6b", fontSize: "13px", letterSpacing: "1px" }}>⚠ {error}</span>
            ) : loading && systemState === "ANALYZING" ? (
              <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "#bf7fff" }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.0, repeat: Infinity, ease: "linear" }}
                  style={{ width: 14, height: 14, border: "2px solid rgba(191,127,255,0.25)", borderTopColor: "#bf7fff", borderRadius: "50%", flexShrink: 0 }}
                />
                <span style={{ fontSize: "12px", letterSpacing: "2px" }}>ANALYZING WITH INOX AI...</span>
              </div>
            ) : loading ? (
              <div style={{ display: "flex", alignItems: "center", gap: "12px", color: "#f0c040" }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                  style={{ width: 14, height: 14, border: "2px solid rgba(240,192,64,0.25)", borderTopColor: "#f0c040", borderRadius: "50%", flexShrink: 0 }}
                />
                <span style={{ fontSize: "12px", letterSpacing: "2px" }}>PROCESSING COMMAND...</span>
              </div>
            ) : response ? (
              <TypewriterText text={response} />
            ) : (
              <span style={{ color: "rgba(0,255,255,0.28)", fontSize: "13px", letterSpacing: "1px" }}>
                Awaiting your command, operator...<BlinkCursor />
              </span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ── Input row ── */}
      <div className="glass-card glow-border" style={{ padding: "20px", borderRadius: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <span style={{ fontSize: "10px", letterSpacing: "3px", color: "#7efcff" }}>COMMAND INPUT</span>
          {history.length > 0 && (
            <span style={{ fontSize: "9px", color: "rgba(0,255,255,0.35)", letterSpacing: "1px" }}>
              ↑↓ history ({history.length})
            </span>
          )}
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <div style={{ flex: 1, position: "relative" }}>
            <span style={{
              position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)",
              color: isDisabled ? "rgba(0,255,255,0.25)" : "#00ffff",
              fontSize: "13px", pointerEvents: "none", transition: "color 0.2s",
            }}>›_</span>
            <input
              ref={inputRef}
              value={input}
              onChange={e => { setInput(e.target.value); setHistIdx(-1); }}
              onKeyDown={handleKeyDown}
              placeholder={online === false ? "Backend offline..." : "Enter command..."}
              disabled={isDisabled}
              style={{
                width: "100%", padding: "14px 16px 14px 40px",
                borderRadius: "11px",
                border: `1px solid ${isDisabled ? "rgba(0,255,255,0.08)" : "rgba(0,255,255,0.2)"}`,
                background: isDisabled ? "rgba(0,255,255,0.01)" : "rgba(0,255,255,0.03)",
                color: isDisabled ? "rgba(229,255,255,0.35)" : "#e5ffff",
                fontSize: "13px", letterSpacing: "1px", outline: "none",
                boxSizing: "border-box", fontFamily: "'Orbitron',monospace",
                transition: "all 0.2s", cursor: isDisabled ? "not-allowed" : "text",
              }}
              onFocus={e => {
                if (!isDisabled) {
                  e.target.style.borderColor = "rgba(0,255,255,0.5)";
                  e.target.style.boxShadow = "0 0 16px rgba(0,255,255,0.1)";
                }
              }}
              onBlur={e => {
                e.target.style.borderColor = isDisabled ? "rgba(0,255,255,0.08)" : "rgba(0,255,255,0.2)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Mic button */}
          <motion.button
            whileHover={!isDisabled ? { scale: 1.06 } : {}}
            whileTap={!isDisabled ? { scale: 0.94 } : {}}
            onClick={() => { if (!listening && !isDisabled) recognitionRef.current?.start(); }}
            disabled={listening || isDisabled}
            title="Voice input"
            style={{
              padding: "14px 15px", borderRadius: "11px",
              border: `1px solid ${listening ? "rgba(255,80,80,0.5)" : "rgba(0,255,255,0.25)"}`,
              background: listening ? "rgba(255,60,60,0.15)" : "rgba(0,255,255,0.06)",
              color: isDisabled ? "rgba(0,255,255,0.3)" : "#00ffff",
              cursor: isDisabled ? "not-allowed" : "pointer",
              fontSize: "15px", transition: "all 0.2s", flexShrink: 0,
            }}
          >
            {listening
              ? <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.6, repeat: Infinity }}>🔴</motion.span>
              : "🎤"}
          </motion.button>

          {/* Execute button */}
          <motion.button
            whileHover={!isDisabled ? { scale: 1.03, boxShadow: "0 0 24px rgba(0,255,255,0.3)" } : {}}
            whileTap={!isDisabled ? { scale: 0.97 } : {}}
            onClick={handleSend}
            disabled={isDisabled}
            style={{
              padding: "14px 24px", borderRadius: "11px",
              border: `1px solid ${isDisabled ? "rgba(0,255,255,0.1)" : "rgba(0,255,255,0.35)"}`,
              background: isDisabled
                ? "rgba(0,255,255,0.02)"
                : "linear-gradient(135deg,rgba(0,255,255,0.13),rgba(29,123,246,0.17))",
              color: isDisabled ? "rgba(0,255,255,0.3)" : "#00ffff",
              fontWeight: 700, cursor: isDisabled ? "not-allowed" : "pointer",
              fontSize: "11px", letterSpacing: "2px", fontFamily: "'Orbitron',monospace",
              whiteSpace: "nowrap", transition: "all 0.2s", flexShrink: 0,
            }}
          >
            {loading ? (
              <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
                ···
              </motion.span>
            ) : "EXECUTE"}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
