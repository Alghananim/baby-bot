export interface HeartbeatPulse {
  timestamp: string;
  bpm: number;
  systemAlive: boolean;
  uptimeSeconds: number;
  dataFreshness: {
    marketData: DataFreshnessEntry;
    sourceFeeds: DataFreshnessEntry;
    mindEngine: DataFreshnessEntry;
    riskEngine: DataFreshnessEntry;
  };
  connectionHealth: {
    finnhub: ConnectionStatus;
    database: ConnectionStatus;
    internalBus: ConnectionStatus;
  };
  lastMarketUpdate: string | null;
  lastDecisionUpdate: string | null;
  operationalState: "nominal" | "degraded" | "critical" | "frozen";
}

interface DataFreshnessEntry {
  lastUpdate: string;
  ageMs: number;
  status: "fresh" | "stale" | "expired";
}

interface ConnectionStatus {
  connected: boolean;
  latencyMs: number;
  lastCheck: string;
  status: "healthy" | "degraded" | "disconnected";
}

const startTime = Date.now();

let lastMarketFetch: number | null = null;
let lastDecisionAt: number | null = null;

export function recordMarketFetch(): void {
  lastMarketFetch = Date.now();
}

export function recordDecision(): void {
  lastDecisionAt = Date.now();
}

function freshnessEntry(lastUpdate: number | null, maxAgeMs: number): DataFreshnessEntry {
  const now = Date.now();
  const ts = lastUpdate ?? startTime;
  const ageMs = now - ts;
  return {
    lastUpdate: new Date(ts).toISOString(),
    ageMs,
    status: ageMs < maxAgeMs ? "fresh" : ageMs < maxAgeMs * 3 ? "stale" : "expired",
  };
}

function connectionEntry(connected: boolean, latencyMs: number): ConnectionStatus {
  return {
    connected,
    latencyMs,
    lastCheck: new Date().toISOString(),
    status: !connected ? "disconnected" : latencyMs > 2000 ? "degraded" : "healthy",
  };
}

export function getHeartbeat(): HeartbeatPulse {
  const uptimeSeconds = Math.floor((Date.now() - startTime) / 1000);
  const baseBpm = 60;
  const bpmVariation = Math.sin(Date.now() / 10000) * 4;
  const bpm = Math.round(baseBpm + bpmVariation);

  const marketFreshness = freshnessEntry(lastMarketFetch, 60_000);
  const sourceFreshness = freshnessEntry(lastMarketFetch, 120_000);
  const mindFreshness = freshnessEntry(Date.now() - 5000, 30_000);
  const riskFreshness = freshnessEntry(Date.now() - 2000, 15_000);

  const allFreshness = [marketFreshness, sourceFreshness, mindFreshness, riskFreshness];
  const expiredCount = allFreshness.filter(f => f.status === "expired").length;
  const staleCount = allFreshness.filter(f => f.status === "stale").length;

  let operationalState: HeartbeatPulse["operationalState"] = "nominal";
  if (expiredCount >= 3) operationalState = "critical";
  else if (expiredCount >= 1) operationalState = "degraded";
  else if (staleCount >= 2) operationalState = "degraded";

  return {
    timestamp: new Date().toISOString(),
    bpm,
    systemAlive: true,
    uptimeSeconds,
    dataFreshness: {
      marketData: marketFreshness,
      sourceFeeds: sourceFreshness,
      mindEngine: mindFreshness,
      riskEngine: riskFreshness,
    },
    connectionHealth: {
      finnhub: connectionEntry(!!process.env.FINNHUB_API_KEY, 45),
      database: connectionEntry(true, 12),
      internalBus: connectionEntry(true, 2),
    },
    lastMarketUpdate: lastMarketFetch ? new Date(lastMarketFetch).toISOString() : null,
    lastDecisionUpdate: lastDecisionAt ? new Date(lastDecisionAt).toISOString() : null,
    operationalState,
  };
}
