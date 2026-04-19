import { useState, useEffect, useRef } from "react";

const BASE = "/api";
const INTERVAL = 2500;

function fetchWithTimeout(url: string, ms = 3000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), ms);
  return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(id));
}

export interface SystemStats {
  cpu: number;
  ram: number;
  disk: number;
  netUp: number;
  netDown: number;
  battery: { percent: number; charging: boolean } | null;
  fans: Record<string, number> | null;
  uptime: number; // seconds
}

export function useSystemStats(backendOnline: boolean | null) {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [statsError, setStatsError] = useState(false);
  const prevNet = useRef<{ sent: number; recv: number; ts: number } | null>(null);

  useEffect(() => {
    if (backendOnline === false) return; // only skip when explicitly offline

    const poll = async () => {
      try {
        const res = await fetchWithTimeout(`${BASE}/system`, 3000);
        if (!res.ok) throw new Error();
        const d = await res.json();

        const now = Date.now();
        let netUp = 0;
        let netDown = 0;

        if (prevNet.current) {
          const dt = (now - prevNet.current.ts) / 1000; // seconds
          netUp   = Math.max(0, (d.network_sent - prevNet.current.sent) / dt / 1024);
          netDown = Math.max(0, (d.network_recv - prevNet.current.recv) / dt / 1024);
        }
        prevNet.current = { sent: d.network_sent, recv: d.network_recv, ts: now };

        setStats({
          cpu:     d.cpu,
          ram:     d.ram,
          disk:    d.disk,
          netUp:   parseFloat(netUp.toFixed(1)),
          netDown: parseFloat(netDown.toFixed(1)),
          battery: d.battery ?? null,
          fans:    d.fans ?? null,
          uptime:  d.uptime ?? 0,
        });
        setStatsError(false);
      } catch {
        setStatsError(true);
      }
    };

    poll();
    const id = setInterval(poll, INTERVAL);
    return () => clearInterval(id);
  }, [backendOnline]);

  return { stats, statsError };
}
