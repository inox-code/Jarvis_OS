import { useState, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadSlim } from "@tsparticles/slim";
import "./App.css";

import { speak } from "./hooks/useVoice";
import { useWeather } from "./hooks/useWeather";
import { useBackend } from "./hooks/useBackend";
import { useSystemStats } from "./hooks/useSystemStats";

import BootScreen from "./components/BootScreen";
import ArcReactor from "./components/ArcReactor";
import SystemPanel from "./components/SystemPanel";
import CommandPanel from "./components/CommandPanel";
import WeatherPanel from "./components/WeatherPanel";

// Particles options extracted to avoid re-creating object on every render
const PARTICLE_OPTIONS = {
  background: { color: "transparent" },
  fpsLimit: 60,
  interactivity: {
    events: { onHover: { enable: true, mode: "repulse" as const }, onClick: { enable: true, mode: "push" as const } },
    modes: { repulse: { distance: 90 }, push: { quantity: 2 } },
  },
  particles: {
    number: { value: 50, density: { enable: true, width: 900, height: 900 } },
    color: { value: "#00ffff" },
    opacity: { value: 0.28 },
    size: { value: { min: 1, max: 2 } },
    links: { enable: true, distance: 120, color: "#00ffff", opacity: 0.08, width: 1 },
    move: { enable: true, speed: 0.5, outModes: { default: "bounce" as const } },
  },
  detectRetina: true,
};

function ScanLine({ delay = 0, speed = 6, opacity = 0.12 }: { delay?: number; speed?: number; opacity?: number }) {
  return (
    <motion.div
      animate={{ top: ["-4%", "104%", "-4%"] }}
      transition={{ duration: speed, repeat: Infinity, ease: "linear", delay }}
      style={{
        position: "fixed", left: 0, right: 0, height: "2px",
        background: "linear-gradient(90deg,transparent,rgba(0,255,255,0.15),transparent)",
        opacity, pointerEvents: "none", zIndex: 3,
      }}
    />
  );
}

function HexGrid() {
  return (
    <svg
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none", zIndex: 0 }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="hex" x="0" y="0" width="56" height="48" patternUnits="userSpaceOnUse">
          <polygon points="28,2 52,14 52,34 28,46 4,34 4,14" fill="none" stroke="#00ffff" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#hex)" />
    </svg>
  );
}

// Staggered panel wrapper — each child fades in with a delay
function FadePanel({ delay, children }: { delay: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const [booted, setBooted]           = useState(false);
  const [particlesReady, setParticlesReady] = useState(false);
  const [time, setTime]               = useState(new Date());

  // All data hooks start immediately — they load in background
  const { location, weather, weatherError, locationError } = useWeather();
  const { response, error, loading, online, systemState, sendCommand, ping } = useBackend();
  const { stats, statsError } = useSystemStats(online);

  // Particles: kick off in background, don't block anything
  useEffect(() => {
    initParticlesEngine(async e => { await loadSlim(e); })
      .then(() => setParticlesReady(true))
      .catch(() => { /* particles are optional — fail silently */ });
  }, []);

  // Clock
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleBoot = useCallback(() => {
    setBooted(true);
    // Slight delay so the fade-in starts before speech
    setTimeout(() => speak("Hello INOX, system initialized. All modules online."), 300);
  }, []);

  return (
    <>
      <AnimatePresence>
        {!booted && <BootScreen onDone={handleBoot} />}
      </AnimatePresence>

      {/* Shell is always mounted — data loads while boot plays */}
      <div className="app-shell">
        <div className="grid-overlay" />
        <HexGrid />
        <ScanLine delay={0} speed={6} opacity={0.15} />
        <ScanLine delay={2.8} speed={9} opacity={0.09} />

        {/* Particles appear when ready — no UI gate */}
        {particlesReady && (
          <Particles
            id="tsparticles"
            options={PARTICLE_OPTIONS}
            style={{ position: "fixed", inset: 0, zIndex: 1 }}
          />
        )}

        {/* Dashboard — fades in after boot, panels stagger */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: booted ? 1 : 0 }}
          transition={{ duration: 0.45 }}
          style={{ position: "relative", zIndex: 2, padding: "22px 28px" }}
        >
          {/* ── TOP BAR ── */}
          <FadePanel delay={0.05}>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginBottom: "24px", borderBottom: "1px solid rgba(0,255,255,0.1)", paddingBottom: "16px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
                <ArcReactor />
                <div>
                  <div style={{ fontSize: "10px", letterSpacing: "5px", color: "#1d7bf6", marginBottom: "3px" }}>
                    INOX INDUSTRIES
                  </div>
                  <div className="holo-text" style={{ fontSize: "32px", fontWeight: 900, letterSpacing: "-1px", lineHeight: 1 }}>
                    I.N.O.X — A.I
                  </div>
                  <div style={{ fontSize: "9px", letterSpacing: "3px", color: "#7efcff", marginTop: "4px" }}>
                    INTELLIGENT NEURAL OPERATIONS EXECUTIVE
                  </div>
                </div>
              </div>

              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: "26px", fontWeight: 700, letterSpacing: "2px", textShadow: "0 0 18px rgba(0,255,255,0.4)" }}>
                  {time.toLocaleTimeString("en-US", { hour12: false })}
                </div>
                <div style={{ fontSize: "9px", color: "#7efcff", letterSpacing: "2px", marginTop: "3px" }}>
                  {time.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }).toUpperCase()}
                </div>
                <div style={{ display: "flex", gap: "7px", marginTop: "8px", justifyContent: "flex-end" }}>
                  {(["CORE", "NET", "SYS"] as const).map((s, i) => (
                    <motion.div
                      key={s}
                      animate={{ opacity: [1, 0.35, 1] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.65 }}
                      style={{ fontSize: "8px", padding: "3px 8px", border: "1px solid rgba(0,255,255,0.26)", borderRadius: "4px", color: "#00ffff", letterSpacing: "1px" }}
                    >
                      {s} ●
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </FadePanel>

          {/* ── MAIN GRID ── */}
          <div style={{ display: "grid", gridTemplateColumns: "290px 1fr", gap: "20px" }}>

            {/* Left column — stagger slightly behind right */}
            <FadePanel delay={0.12}>
              <SystemPanel
                online={online}
                systemState={systemState}
                stats={stats}
                statsError={statsError}
                onCommand={sendCommand}
                onRetry={ping}
              />
            </FadePanel>

            {/* Right column — two panels staggered */}
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <FadePanel delay={0.08}>
                <CommandPanel
                  response={response}
                  error={error}
                  loading={loading}
                  online={online}
                  systemState={systemState}
                  onSend={sendCommand}
                />
              </FadePanel>
              <FadePanel delay={0.18}>
                <WeatherPanel
                  location={location}
                  weather={weather}
                  weatherError={weatherError}
                  locationError={locationError}
                />
              </FadePanel>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
}
