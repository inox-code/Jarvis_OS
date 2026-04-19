import { motion } from "framer-motion";
import StatBar from "./StatBar";
import type { SystemStats } from "../hooks/useSystemStats";
import type { SystemState } from "../hooks/useBackend";

const CHIPS = [
  { label: "HELLO JARVIS", cmd: "hello" },
  { label: "OPEN HEALTH",  cmd: "health" },
  { label: "SHOW STATUS",  cmd: "status" },
  { label: "HELP",         cmd: "help" },
];

interface Props {
  online: boolean | null;
  systemState: SystemState;
  stats: SystemStats | null;
  statsError: boolean;
  onCommand: (cmd: string) => void;
  onRetry: () => void;
}

function fmt(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB/s`;
  return `${kb.toFixed(0)} KB/s`;
}

function fmtUptime(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function MiniWidget({ label, value, sub, percent, color = "#00ffff" }: {
  label: string; value: string; sub?: string; percent: number; color?: string;
}) {
  return (
    <div style={{
      padding: "11px 13px", borderRadius: "11px",
      border: `1px solid ${color}22`,
      background: "rgba(0,6,16,0.75)",
      position: "relative", overflow: "hidden",
    }}>
      <motion.div
        animate={{ width: `${Math.min(percent, 100)}%` }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        style={{
          position: "absolute", left: 0, top: 0, bottom: 0,
          background: `linear-gradient(90deg,${color}16,${color}06)`,
        }}
      />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "5px" }}>
          <span style={{ fontSize: "9px", letterSpacing: "1.5px", color: `${color}bb` }}>{label}</span>
          <span style={{ fontSize: "13px", fontWeight: 700, color: "#fff" }}>{value}</span>
        </div>
        <div style={{ height: "2px", background: "rgba(255,255,255,0.05)", borderRadius: "2px", overflow: "hidden" }}>
          <motion.div
            animate={{ width: `${Math.min(percent, 100)}%` }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            style={{ height: "100%", background: `linear-gradient(90deg,${color},${color}66)`, boxShadow: `0 0 5px ${color}` }}
          />
        </div>
        {sub && <div style={{ fontSize: "9px", color: "#7efcff", marginTop: "3px", letterSpacing: "1px" }}>{sub}</div>}
      </div>
    </div>
  );
}

function SkeletonBar() {
  return (
    <div style={{ marginBottom: "13px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
        <motion.div animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 1.4, repeat: Infinity }}
          style={{ height: "9px", width: "72px", background: "rgba(0,255,255,0.1)", borderRadius: "4px" }} />
        <motion.div animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 1.4, repeat: Infinity, delay: 0.2 }}
          style={{ height: "9px", width: "32px", background: "rgba(0,255,255,0.1)", borderRadius: "4px" }} />
      </div>
      <div style={{ height: "3px", background: "rgba(0,255,255,0.05)", borderRadius: "2px" }} />
    </div>
  );
}

export default function SystemPanel({ online, systemState, stats, statsError, onCommand, onRetry }: Props) {
  const statusColor =
    online === true  ? (
      systemState === "IDLE"       ? "#00ffff"  :
      systemState === "PROCESSING" ? "#f0c040"  :
      systemState === "ANALYZING"  ? "#bf7fff"  : "#00ffaa"
    ) :
    online === false ? "#ff5555" : "#f0c040";

  const statusText =
    online === false ? "OFFLINE" :
    online === null  ? "CONNECTING..." :
    systemState === "PROCESSING" ? "PROCESSING" :
    systemState === "ANALYZING"  ? "ANALYZING" :
    systemState === "RESPONDING" ? "RESPONDING" : "ONLINE";

  const cpuColor  = (stats?.cpu  ?? 0) > 85 ? "#ff5555" : (stats?.cpu  ?? 0) > 65 ? "#f0c040" : "#00ffff";
  const ramColor  = (stats?.ram  ?? 0) > 85 ? "#ff5555" : (stats?.ram  ?? 0) > 65 ? "#f0c040" : "#00e5ff";
  const diskColor = (stats?.disk ?? 0) > 88 ? "#ff5555" : (stats?.disk ?? 0) > 70 ? "#f0c040" : "#1d7bf6";

  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, delay: 0.4 }}
      style={{ display: "flex", flexDirection: "column", gap: "14px" }}
    >
      {/* ── Status badge ── */}
      <div className="glass-card glow-border" style={{ padding: "13px 17px", borderRadius: "13px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <motion.div
            animate={{
              opacity: online === true ? [1, 0.2, 1] : 1,
              scale:   online === true ? [1, 1.4, 1] : 1,
            }}
            transition={{ duration: 1.4, repeat: Infinity }}
            style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor, boxShadow: `0 0 8px ${statusColor}` }}
          />
          <span style={{ fontSize: "10px", letterSpacing: "2px", color: statusColor }}>
            INOX CORE — {statusText}
          </span>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {stats && (
            <span style={{ fontSize: "9px", color: "rgba(0,255,255,0.4)", letterSpacing: "1px" }}>
              UP {fmtUptime(stats.uptime)}
            </span>
          )}
          {online === false && (
            <motion.button
              whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={onRetry}
              style={{ fontSize: "9px", letterSpacing: "1px", padding: "4px 10px", border: "1px solid rgba(255,85,85,0.4)", borderRadius: "6px", background: "rgba(255,85,85,0.1)", color: "#ff8888", cursor: "pointer" }}
            >
              RETRY
            </motion.button>
          )}
        </div>
      </div>

      {/* ── Live diagnostics ── */}
      <div className="glass-card pulse-card glow-border" style={{ padding: "17px", borderRadius: "15px" }}>
        <div style={{ fontSize: "10px", letterSpacing: "3px", color: "#7efcff", marginBottom: "14px", display: "flex", alignItems: "center", gap: "8px" }}>
          <motion.div animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
            style={{ width: 6, height: 6, borderRadius: "50%", background: stats ? "#00ffff" : "#f0c040" }} />
          {stats ? "LIVE DIAGNOSTICS" : statsError ? "DIAGNOSTICS OFFLINE" : "LOADING..."}
        </div>

        {stats ? (
          <>
            <StatBar label="ARC CORE  (CPU)"     value={`${stats.cpu.toFixed(1)}%`}  percent={stats.cpu}  color={cpuColor} />
            <StatBar label="NEURAL LOAD (RAM)"   value={`${stats.ram.toFixed(1)}%`}  percent={stats.ram}  color={ramColor} />
            <StatBar label="STORAGE CORE (DISK)" value={`${stats.disk.toFixed(1)}%`} percent={stats.disk} color={diskColor} />
          </>
        ) : (
          <><SkeletonBar /><SkeletonBar /><SkeletonBar /></>
        )}
      </div>

      {/* ── Network + Battery + Fan ── */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "9px" }}>
        <MiniWidget
          label="NET ↑ UPLOAD"
          value={stats ? fmt(stats.netUp) : "—"}
          percent={stats ? Math.min(100, (stats.netUp / 500) * 100) : 0}
          color="#1d7bf6"
        />
        <MiniWidget
          label="NET ↓ DOWNLOAD"
          value={stats ? fmt(stats.netDown) : "—"}
          percent={stats ? Math.min(100, (stats.netDown / 1000) * 100) : 0}
          color="#00e5ff"
        />
        {stats?.battery ? (
          <MiniWidget
            label="BATTERY"
            value={`${stats.battery.percent}%`}
            sub={stats.battery.charging ? "⚡ CHARGING" : "🔋 DISCHARGING"}
            percent={stats.battery.percent}
            color={stats.battery.percent < 20 ? "#ff5555" : stats.battery.charging ? "#00ffaa" : "#f0c040"}
          />
        ) : (
          <div style={{ padding: "11px 13px", borderRadius: "11px", border: "1px solid rgba(0,255,255,0.08)", background: "rgba(0,6,16,0.75)" }}>
            <div style={{ fontSize: "9px", letterSpacing: "1.5px", color: "rgba(126,252,255,0.4)", marginBottom: "3px" }}>BATTERY</div>
            <div style={{ fontSize: "10px", color: "rgba(126,252,255,0.3)", letterSpacing: "1px" }}>SENSOR N/A</div>
          </div>
        )}
        {stats?.fans && Object.keys(stats.fans).length > 0 ? (
          <MiniWidget
            label="FAN RPM"
            value={`${Object.values(stats.fans)[0]}`}
            sub="RPM"
            percent={Math.min(100, (Object.values(stats.fans)[0] / 6000) * 100)}
            color="#7efcff"
          />
        ) : (
          <div style={{ padding: "11px 13px", borderRadius: "11px", border: "1px solid rgba(0,255,255,0.08)", background: "rgba(0,6,16,0.75)" }}>
            <div style={{ fontSize: "9px", letterSpacing: "1.5px", color: "rgba(126,252,255,0.4)", marginBottom: "3px" }}>FAN SENSOR</div>
            <div style={{ fontSize: "10px", color: "rgba(126,252,255,0.3)", letterSpacing: "1px" }}>UNAVAILABLE</div>
          </div>
        )}
      </div>

      {/* ── Quick commands ── */}
      <div className="glass-card pulse-card glow-border" style={{ padding: "16px", borderRadius: "15px" }}>
        <div style={{ fontSize: "10px", letterSpacing: "3px", color: "#7efcff", marginBottom: "11px" }}>QUICK COMMANDS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
          {CHIPS.map(({ label, cmd }, i) => (
            <motion.button
              key={cmd}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55 + i * 0.07 }}
              whileHover={{ x: 5, background: "rgba(0,255,255,0.1)", borderColor: "rgba(0,255,255,0.35)" }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onCommand(cmd)}
              disabled={online === false}
              style={{
                background: "rgba(0,255,255,0.04)", border: "1px solid rgba(0,255,255,0.12)",
                borderRadius: "9px", color: online === false ? "rgba(200,255,255,0.3)" : "#c8ffff",
                padding: "9px 12px", cursor: online === false ? "not-allowed" : "pointer",
                textAlign: "left", fontSize: "11px", letterSpacing: "1px",
                display: "flex", alignItems: "center", gap: "9px", transition: "all 0.2s",
              }}
            >
              <span style={{ color: online === false ? "rgba(0,255,255,0.3)" : "#00ffff", fontSize: "13px" }}>›</span>
              {label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* ── Threat level ── */}
      <div className="glass-card glow-border" style={{ padding: "14px 17px", borderRadius: "13px" }}>
        <div style={{ fontSize: "10px", letterSpacing: "3px", color: "#7efcff", marginBottom: "9px" }}>THREAT ASSESSMENT</div>
        <div style={{ display: "flex", gap: "5px" }}>
          {[1,2,3,4,5].map(n => (
            <motion.div key={n}
              animate={n <= 1 ? { opacity: [1, 0.25, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity, delay: n * 0.2 }}
              style={{ flex: 1, height: "22px", borderRadius: "4px", background: n <= 1 ? "rgba(0,255,255,0.4)" : "rgba(0,255,255,0.05)", border: "1px solid rgba(0,255,255,0.14)" }}
            />
          ))}
        </div>
        <div style={{ fontSize: "9px", color: "#7efcff", marginTop: "6px", letterSpacing: "2px" }}>LEVEL 1 — MINIMAL</div>
      </div>
    </motion.div>
  );
}
