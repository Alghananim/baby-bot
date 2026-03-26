export type SourceTier = "primary" | "secondary" | "backup";
export type SourceCategory = "market_data" | "news" | "sentiment" | "liquidity" | "macro" | "geopolitical" | "technical";
export type SourceStatus = "active" | "degraded" | "offline" | "stale";
export type FreshnessLevel = "realtime" | "recent" | "delayed" | "stale" | "expired";

export interface SourceProfile {
  id: string;
  name: string;
  tier: SourceTier;
  category: SourceCategory;
  trustScore: number;
  freshnessScore: number;
  freshness: FreshnessLevel;
  status: SourceStatus;
  lastCheck: string;
  lastDataReceived: string;
  latencyMs: number;
  uptimePercent: number;
  conflictsWith: string[];
  reliabilityHistory: { date: string; score: number }[];
  isDirectData: boolean;
  relevanceToGold: number;
  relevanceToOil: number;
  falseSignalRate: number;
  dataPointsToday: number;
}

export interface SourceConflict {
  id: string;
  timestamp: string;
  sourceA: string;
  sourceB: string;
  asset: "gold" | "oil" | "both";
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  resolution: "pending" | "resolved_a" | "resolved_b" | "both_valid" | "both_invalid";
  impact: string;
}

export interface SourceHealthReport {
  overallIntegrity: number;
  overallStatus: "healthy" | "degraded" | "critical";
  activeSourceCount: number;
  degradedSourceCount: number;
  offlineSourceCount: number;
  averageTrustScore: number;
  averageLatencyMs: number;
  conflictCount: number;
  sources: SourceProfile[];
  activeConflicts: SourceConflict[];
  lastFullScan: string;
}

const sources: SourceProfile[] = [
  {
    id: "src-finnhub", name: "Finnhub Market Data", tier: "primary", category: "market_data",
    trustScore: 96.5, freshnessScore: 95, freshness: "realtime", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date().toISOString(),
    latencyMs: 45, uptimePercent: 99.8, conflictsWith: [], reliabilityHistory: [],
    isDirectData: true, relevanceToGold: 95, relevanceToOil: 95, falseSignalRate: 0.5, dataPointsToday: 1240,
  },
  {
    id: "src-bloomberg", name: "Bloomberg Terminal Feed", tier: "primary", category: "market_data",
    trustScore: 99.9, freshnessScore: 99, freshness: "realtime", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 2000).toISOString(),
    latencyMs: 12, uptimePercent: 99.99, conflictsWith: [], reliabilityHistory: [],
    isDirectData: true, relevanceToGold: 100, relevanceToOil: 100, falseSignalRate: 0.1, dataPointsToday: 4820,
  },
  {
    id: "src-cme", name: "CME Order Book L2", tier: "primary", category: "liquidity",
    trustScore: 99.5, freshnessScore: 98, freshness: "realtime", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 500).toISOString(),
    latencyMs: 8, uptimePercent: 99.95, conflictsWith: [], reliabilityHistory: [],
    isDirectData: true, relevanceToGold: 90, relevanceToOil: 85, falseSignalRate: 0.2, dataPointsToday: 12400,
  },
  {
    id: "src-reuters", name: "Reuters News Wire", tier: "primary", category: "news",
    trustScore: 97.0, freshnessScore: 92, freshness: "recent", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 120000).toISOString(),
    latencyMs: 320, uptimePercent: 99.7, conflictsWith: ["src-sentiment-nlp"], reliabilityHistory: [],
    isDirectData: false, relevanceToGold: 80, relevanceToOil: 90, falseSignalRate: 3.2, dataPointsToday: 67,
  },
  {
    id: "src-fed", name: "Federal Reserve Economic Data", tier: "primary", category: "macro",
    trustScore: 100.0, freshnessScore: 75, freshness: "delayed", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 3600000).toISOString(),
    latencyMs: 200, uptimePercent: 99.9, conflictsWith: [], reliabilityHistory: [],
    isDirectData: true, relevanceToGold: 95, relevanceToOil: 70, falseSignalRate: 0, dataPointsToday: 3,
  },
  {
    id: "src-eia", name: "EIA Petroleum Data", tier: "primary", category: "macro",
    trustScore: 100.0, freshnessScore: 60, freshness: "delayed", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 86400000).toISOString(),
    latencyMs: 180, uptimePercent: 99.9, conflictsWith: [], reliabilityHistory: [],
    isDirectData: true, relevanceToGold: 20, relevanceToOil: 100, falseSignalRate: 0, dataPointsToday: 0,
  },
  {
    id: "src-sentiment-nlp", name: "News Sentiment NLP Engine", tier: "secondary", category: "sentiment",
    trustScore: 88.0, freshnessScore: 85, freshness: "recent", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 60000).toISOString(),
    latencyMs: 1200, uptimePercent: 98.5, conflictsWith: ["src-reuters"], reliabilityHistory: [],
    isDirectData: false, relevanceToGold: 65, relevanceToOil: 70, falseSignalRate: 8.5, dataPointsToday: 340,
  },
  {
    id: "src-darkpool", name: "Dark Pool Flow Scanner", tier: "secondary", category: "liquidity",
    trustScore: 82.0, freshnessScore: 70, freshness: "delayed", status: "degraded",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 300000).toISOString(),
    latencyMs: 2800, uptimePercent: 94.2, conflictsWith: [], reliabilityHistory: [],
    isDirectData: false, relevanceToGold: 60, relevanceToOil: 50, falseSignalRate: 12.0, dataPointsToday: 45,
  },
  {
    id: "src-geopolitical", name: "Geopolitical Risk Monitor", tier: "secondary", category: "geopolitical",
    trustScore: 91.0, freshnessScore: 80, freshness: "recent", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date(Date.now() - 180000).toISOString(),
    latencyMs: 450, uptimePercent: 97.8, conflictsWith: [], reliabilityHistory: [],
    isDirectData: false, relevanceToGold: 75, relevanceToOil: 95, falseSignalRate: 5.5, dataPointsToday: 12,
  },
  {
    id: "src-technical", name: "Technical Indicator Engine", tier: "secondary", category: "technical",
    trustScore: 93.0, freshnessScore: 95, freshness: "realtime", status: "active",
    lastCheck: new Date().toISOString(), lastDataReceived: new Date().toISOString(),
    latencyMs: 50, uptimePercent: 99.5, conflictsWith: [], reliabilityHistory: [],
    isDirectData: false, relevanceToGold: 85, relevanceToOil: 85, falseSignalRate: 6.0, dataPointsToday: 2880,
  },
];

const conflicts: SourceConflict[] = [
  {
    id: "conf-1", timestamp: new Date(Date.now() - 1800000).toISOString(),
    sourceA: "Reuters News Wire", sourceB: "News Sentiment NLP Engine",
    asset: "oil", description: "Reuters reporting supply disruption as bullish, NLP engine classifying same event as neutral-negative due to historical pattern matching",
    severity: "medium", resolution: "pending", impact: "Oil bias confidence reduced by 8%",
  },
];

export function getSourceHealthReport(): SourceHealthReport {
  const active = sources.filter(s => s.status === "active").length;
  const degraded = sources.filter(s => s.status === "degraded").length;
  const offline = sources.filter(s => s.status === "offline").length;
  const avgTrust = Math.round(sources.reduce((s, src) => s + src.trustScore, 0) / sources.length * 10) / 10;
  const avgLatency = Math.round(sources.reduce((s, src) => s + src.latencyMs, 0) / sources.length);
  const overall = avgTrust > 92 && degraded === 0 ? "healthy" : avgTrust > 80 ? "degraded" : "critical";

  return {
    overallIntegrity: avgTrust,
    overallStatus: overall,
    activeSourceCount: active,
    degradedSourceCount: degraded,
    offlineSourceCount: offline,
    averageTrustScore: avgTrust,
    averageLatencyMs: avgLatency,
    conflictCount: conflicts.length,
    sources,
    activeConflicts: conflicts,
    lastFullScan: new Date().toISOString(),
  };
}
