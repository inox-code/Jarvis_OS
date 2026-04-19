import { motion } from "framer-motion";
import type { WeatherData, LocationData } from "../hooks/useWeather";

interface Props {
  location: LocationData | null;
  weather: WeatherData | null;
  weatherError: string | null;
  locationError: string | null;
}

export default function WeatherPanel({ location, weather, weatherError, locationError }: Props) {
  return (
    <>
      {/* Location + Weather card */}
      <div className="glass-card glow-border" style={{ padding: "22px", borderRadius: "18px", color: "#c8ffff" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          <div>
            <div style={{ fontSize: "9px", letterSpacing: "3px", color: "#7efcff", marginBottom: "8px" }}>📍 LOCATION</div>
            {locationError ? (
              <p style={{ fontSize: "12px", color: "#ff8383", margin: 0 }}>{locationError}</p>
            ) : location ? (
              <>
                <p style={{ fontSize: "13px", color: "#fff", margin: "0 0 4px" }}>
                  {weather?.city || "Locating..."}
                </p>
                <p style={{ fontSize: "10px", color: "#7efcff", margin: 0, letterSpacing: "1px" }}>
                  {location.lat.toFixed(4)}°N, {location.lon.toFixed(4)}°E
                </p>
              </>
            ) : (
              <p style={{ fontSize: "12px", color: "#7efcff", margin: 0 }}>Detecting...</p>
            )}
          </div>

          <div>
            <div style={{ fontSize: "9px", letterSpacing: "3px", color: "#7efcff", marginBottom: "8px" }}>🌦 WEATHER</div>
            {weather ? (
              <>
                <p style={{ fontSize: "22px", fontWeight: 700, color: "#fff", margin: "0 0 2px" }}>{weather.temp}°C</p>
                <p style={{ fontSize: "11px", color: "#99ffff", margin: 0, textTransform: "capitalize", letterSpacing: "1px" }}>
                  {weather.description}
                </p>
              </>
            ) : weatherError ? (
              <p style={{ fontSize: "11px", color: "#ff8383", margin: 0 }}>{weatherError}</p>
            ) : (
              <motion.p
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                style={{ fontSize: "12px", color: "#7efcff", margin: 0 }}
              >
                Loading...
              </motion.p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom info tiles */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}
      >
        {[
          {
            label: "LOCATION",
            value: weather?.city || (location ? `${location.lat.toFixed(2)}°, ${location.lon.toFixed(2)}°` : "Detecting..."),
          },
          {
            label: "WEATHER",
            value: weather ? `${weather.temp}°C — ${weather.condition}` : (weatherError ? "Unavailable" : "Loading..."),
          },
          { label: "PROTOCOL", value: "INOX-AI ACTIVE" },
          { label: "CLEARANCE", value: "LEVEL 5 — ALPHA" },
        ].map(({ label, value }) => (
          <div
            key={label}
            style={{
              flex: 1, minWidth: "110px", padding: "13px 15px",
              border: "1px solid rgba(0,255,255,0.1)", borderRadius: "12px",
              background: "rgba(0,10,20,0.6)",
            }}
          >
            <div style={{ fontSize: "9px", letterSpacing: "2px", color: "#7efcff", marginBottom: "5px" }}>{label}</div>
            <div style={{ fontSize: "11px", color: "#fff", letterSpacing: "1px" }}>{value}</div>
          </div>
        ))}
      </motion.div>
    </>
  );
}
