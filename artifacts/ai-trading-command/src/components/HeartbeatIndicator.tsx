import { motion } from "framer-motion";
import { useHeartbeat } from "@/hooks/use-baby-api";

export function HeartbeatIndicator() {
  const { data: hb } = useHeartbeat();
  const bpm = hb?.bpm ?? 62;
  const alive = hb?.systemAlive ?? true;
  const state = hb?.operationalState ?? "nominal";
  const duration = 60 / bpm;

  const stateColor =
    state === "nominal" ? "bg-emerald-400" :
    state === "degraded" ? "bg-amber-400" :
    "bg-red-400";

  const stateGlow =
    state === "nominal" ? "shadow-emerald-400/40" :
    state === "degraded" ? "shadow-amber-400/40" :
    "shadow-red-400/40";

  if (!alive) {
    return <div className="w-2 h-2 rounded-full bg-red-500" />;
  }

  return (
    <div className="flex items-center gap-1.5">
      <motion.div
        animate={{
          scale: [1, 1.4, 1, 1.15, 1],
          opacity: [0.7, 1, 0.7, 0.9, 0.7],
        }}
        transition={{
          duration,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className={`w-2 h-2 rounded-full ${stateColor} shadow-sm ${stateGlow}`}
      />
    </div>
  );
}

export function HeartbeatBpm() {
  const { data: hb } = useHeartbeat();
  const bpm = hb?.bpm ?? 62;

  return (
    <span className="text-[10px] text-white/30 font-medium tabular-nums">
      {bpm} BPM
    </span>
  );
}

export function LastUpdateTime() {
  const { data: hb } = useHeartbeat();
  const lastUpdate = hb?.lastMarketUpdate;

  if (!lastUpdate) return null;

  const ago = Math.floor((Date.now() - new Date(lastUpdate).getTime()) / 1000);
  const label = ago < 60 ? `${ago}s ago` : `${Math.floor(ago / 60)}m ago`;

  return (
    <span className="text-[10px] text-white/20 font-medium">
      Updated {label}
    </span>
  );
}
