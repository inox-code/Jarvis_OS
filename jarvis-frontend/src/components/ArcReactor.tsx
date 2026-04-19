import { motion } from "framer-motion";

function PulseRing({ size, delay }: { size: number; delay: number }) {
  return (
    <motion.div
      animate={{ scale: [1, 1.65, 1], opacity: [0.55, 0, 0.55] }}
      transition={{ duration: 2.6, delay, repeat: Infinity, ease: "easeInOut" }}
      style={{
        position: "absolute", width: size, height: size, borderRadius: "50%",
        border: "1px solid rgba(0,255,255,0.4)",
        top: "50%", left: "50%", transform: "translate(-50%,-50%)",
        pointerEvents: "none",
      }}
    />
  );
}

export default function ArcReactor() {
  return (
    <div style={{ position: "relative", width: 88, height: 88, flexShrink: 0 }}>
      <PulseRing size={88} delay={0} />
      <PulseRing size={88} delay={0.85} />
      <PulseRing size={88} delay={1.7} />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        style={{
          position: "absolute", inset: 8, borderRadius: "50%",
          border: "2px solid transparent",
          borderTopColor: "#00ffff", borderRightColor: "rgba(0,255,255,0.25)",
        }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
        style={{
          position: "absolute", inset: 18, borderRadius: "50%",
          border: "1px solid transparent",
          borderTopColor: "#1d7bf6", borderLeftColor: "rgba(29,123,246,0.3)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <motion.div
          animate={{ boxShadow: ["0 0 10px 3px rgba(0,255,255,0.5)","0 0 26px 10px rgba(0,255,255,0.85)","0 0 10px 3px rgba(0,255,255,0.5)"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          style={{ width: 26, height: 26, borderRadius: "50%", background: "radial-gradient(circle,#fff,#00ffff)" }}
        />
      </div>
    </div>
  );
}
