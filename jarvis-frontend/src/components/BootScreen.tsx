import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const PHASES = [
  { text: "INOX INDUSTRIES INITIALIZING...",  sub: "LOADING CORE MODULES"         },
  { text: "CONNECTING TO CORE SYSTEM...",     sub: "ESTABLISHING SECURE UPLINK"   },
  { text: "AI ONLINE",                        sub: "ALL SYSTEMS NOMINAL"          },
];

const PHASE_MS = 800; // ms per phase → total ~2.4 s

export default function BootScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase]   = useState(0);   // 0 | 1 | 2
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    timers.push(setTimeout(() => setPhase(1), PHASE_MS));
    timers.push(setTimeout(() => setPhase(2), PHASE_MS * 2));
    timers.push(setTimeout(() => setExiting(true), PHASE_MS * 3));
    timers.push(setTimeout(() => onDone(), PHASE_MS * 3 + 400));

    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const progress = ((phase + 1) / PHASES.length) * 100;

  return (
    <motion.div
      animate={exiting ? { opacity: 0, scale: 1.015 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeIn" }}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "linear-gradient(160deg,#000 0%,#010810 60%,#02030a 100%)",
        display: "flex", flexDirection: "column",
        justifyContent: "center", alignItems: "center",
        fontFamily: "'Orbitron',monospace",
        overflow: "hidden",
      }}
    >
      {/* Background hex shimmer */}
      <motion.div
        animate={{ opacity: [0.015, 0.04, 0.015] }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          backgroundImage: "radial-gradient(circle at 50% 50%, rgba(0,255,255,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: "center", marginBottom: "52px" }}
      >
        <div style={{ fontSize: "10px", letterSpacing: "8px", color: "#1d7bf6", marginBottom: "10px" }}>
          ◈ INOX INDUSTRIES ◈
        </div>
        <div style={{
          fontSize: "42px", fontWeight: 900, letterSpacing: "-1px",
          background: "linear-gradient(135deg,#00ffff 0%,#7efcff 45%,#1d7bf6 100%)",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          filter: "drop-shadow(0 0 18px rgba(0,255,255,0.55))",
        }}>
          I.N.O.X — A.I
        </div>
        <div style={{ fontSize: "9px", letterSpacing: "4px", color: "#7efcff88", marginTop: "6px" }}>
          INTELLIGENT NEURAL OPERATIONS EXECUTIVE
        </div>
      </motion.div>

      {/* Phase text */}
      <div style={{ width: "420px", maxWidth: "90vw", marginBottom: "32px", textAlign: "left" }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={phase}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.22 }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "6px" }}>
              <motion.span
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity }}
                style={{ color: "#00ffff", fontSize: "16px" }}
              >›</motion.span>
              <span style={{
                fontSize: "13px", letterSpacing: "2px",
                color: phase === 2 ? "#00ffaa" : "#00ffff",
                fontWeight: phase === 2 ? 700 : 400,
              }}>
                {PHASES[phase].text}
              </span>
              {phase === 2 && (
                <motion.span
                  initial={{ scale: 0 }} animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 300 }}
                  style={{ fontSize: "14px" }}
                >✓</motion.span>
              )}
            </div>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: "#1a5a5a", paddingLeft: "28px" }}>
              {PHASES[phase].sub}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress bar */}
      <div style={{ width: "420px", maxWidth: "90vw" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
          <span style={{ fontSize: "9px", letterSpacing: "2px", color: "#1a5a5a" }}>BOOT PROGRESS</span>
          <span style={{ fontSize: "9px", letterSpacing: "1px", color: "#00ffff88" }}>
            {Math.round(progress)}%
          </span>
        </div>
        <div style={{
          height: "3px", background: "rgba(0,255,255,0.08)",
          borderRadius: "2px", overflow: "hidden",
        }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{
              height: "100%",
              background: "linear-gradient(90deg,#1d7bf6,#00ffff)",
              boxShadow: "0 0 10px rgba(0,255,255,0.6)",
              borderRadius: "2px",
            }}
          />
        </div>

        {/* Phase dots */}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
          {PHASES.map((p, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <motion.div
                animate={i <= phase
                  ? { background: "#00ffff", boxShadow: "0 0 8px rgba(0,255,255,0.8)" }
                  : { background: "rgba(0,255,255,0.12)", boxShadow: "none" }
                }
                transition={{ duration: 0.3 }}
                style={{ width: 6, height: 6, borderRadius: "50%" }}
              />
              <span style={{ fontSize: "8px", letterSpacing: "1px", color: i <= phase ? "#7efcff" : "#1a4a4a" }}>
                {p.text.split(" ")[0]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <motion.div
        animate={{ opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        style={{ position: "absolute", bottom: "28px", fontSize: "8px", letterSpacing: "4px", color: "#0d3a3a" }}
      >
        INOX AI CORE — AUTHORIZED ACCESS ONLY
      </motion.div>
    </motion.div>
  );
}
