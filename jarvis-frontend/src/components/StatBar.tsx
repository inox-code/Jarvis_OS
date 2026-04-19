import { motion } from "framer-motion";

interface Props {
  label: string;
  value: string;
  percent: number;
  color?: string;
}

export default function StatBar({ label, value, percent, color }: Props) {
  const c = color ?? (percent > 80 ? "#ff5555" : percent > 60 ? "#f0c040" : "#00ffff");
  return (
    <div style={{ marginBottom: "13px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "5px" }}>
        <span style={{ fontSize: "10px", letterSpacing: "1.5px", color: "#7efcff", textTransform: "uppercase" }}>{label}</span>
        <span style={{ fontSize: "11px", color: "#fff", fontWeight: 700 }}>{value}</span>
      </div>
      <div style={{ height: "3px", background: "rgba(0,255,255,0.08)", borderRadius: "2px", overflow: "hidden" }}>
        <motion.div
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{ height: "100%", background: `linear-gradient(90deg,${c},${c}88)`, borderRadius: "2px", boxShadow: `0 0 8px ${c}88` }}
        />
      </div>
    </div>
  );
}
