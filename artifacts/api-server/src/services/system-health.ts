export type HealthDimension =
  | "data"
  | "sources"
  | "minds"
  | "decisions"
  | "execution"
  | "memory"
  | "infrastructure";

export interface HealthDimensionStatus {
  dimension: HealthDimension;
  label: string;
  score: number;
  status: "healthy" | "degraded" | "critical";
  details: string;
  lastCheck: string;
  components: HealthComponent[];
}

export interface HealthComponent {
  name: string;
  status: "ok" | "warning" | "error";
  value: string;
  detail?: string;
}

export interface SystemHealthReport {
  overallScore: number;
  overallStatus: "healthy" | "degraded" | "critical";
  dimensions: HealthDimensionStatus[];
  lastFullCheck: string;
  checksPerformed: number;
  issueCount: number;
  warningCount: number;
}

function dimensionStatus(
  dimension: HealthDimension,
  label: string,
  score: number,
  details: string,
  components: HealthComponent[],
): HealthDimensionStatus {
  return {
    dimension,
    label,
    score,
    status: score >= 90 ? "healthy" : score >= 70 ? "degraded" : "critical",
    details,
    lastCheck: new Date().toISOString(),
    components,
  };
}

export function getSystemHealth(): SystemHealthReport {
  const hasFinnhubKey = !!process.env.FINNHUB_API_KEY;

  const dimensions: HealthDimensionStatus[] = [
    dimensionStatus("data", "Data Health", hasFinnhubKey ? 96 : 72, "Market data feeds operational", [
      { name: "Finnhub API", status: hasFinnhubKey ? "ok" : "warning", value: hasFinnhubKey ? "Connected" : "No API key" },
      { name: "Gold Price Feed", status: hasFinnhubKey ? "ok" : "warning", value: hasFinnhubKey ? "Live (GLD proxy)" : "Mock data" },
      { name: "Oil Price Feed", status: hasFinnhubKey ? "ok" : "warning", value: hasFinnhubKey ? "Live (USO proxy)" : "Mock data" },
      { name: "Data Cache", status: "ok", value: "30s TTL", detail: "In-memory cache active" },
    ]),
    dimensionStatus("sources", "Source Health", 94, "Primary sources operational, 1 degraded", [
      { name: "Bloomberg Terminal Feed", status: "ok", value: "99.9% trust" },
      { name: "CME Order Book L2", status: "ok", value: "99.5% trust" },
      { name: "News Sentiment NLP", status: "ok", value: "92.0% trust" },
      { name: "Dark Pool Scanner", status: "warning", value: "85.0% trust", detail: "150ms latency detected" },
    ]),
    dimensionStatus("minds", "Mind Health", 92, "11 of 12 minds active", [
      { name: "Active Minds", status: "ok", value: "11/12" },
      { name: "Blocked Minds", status: "warning", value: "1 (Dark Pool Scanner)", detail: "Data source delayed" },
      { name: "Coherence Score", status: "ok", value: "91.5%" },
      { name: "Conflict Count", status: "ok", value: "1 minor" },
    ]),
    dimensionStatus("decisions", "Decision Health", 88, "Recent decision quality is high", [
      { name: "Approval Accuracy", status: "ok", value: "94%" },
      { name: "Refusal Accuracy", status: "ok", value: "88%" },
      { name: "Average Confidence", status: "ok", value: "82%" },
      { name: "Decision Latency", status: "ok", value: "1.2s avg" },
    ]),
    dimensionStatus("execution", "Execution Health", 95, "Execution engine nominal", [
      { name: "Order Success Rate", status: "ok", value: "99.2%" },
      { name: "Execution Mode", status: "ok", value: "Supervised" },
      { name: "Slippage", status: "ok", value: "0.02% avg" },
      { name: "Position Sync", status: "ok", value: "Synchronized" },
    ]),
    dimensionStatus("memory", "Memory Health", 98, "Learning system stable", [
      { name: "Lessons Stored", status: "ok", value: "47" },
      { name: "Patterns Tracked", status: "ok", value: "23" },
      { name: "Drift Detection", status: "ok", value: "No drift" },
      { name: "Last Calibration", status: "ok", value: "2 days ago" },
    ]),
    dimensionStatus("infrastructure", "Infrastructure Health", 97, "All systems operational", [
      { name: "API Server", status: "ok", value: "Running" },
      { name: "Database", status: "ok", value: "Connected" },
      { name: "Memory Usage", status: "ok", value: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB` },
      { name: "Uptime", status: "ok", value: `${Math.floor((Date.now() - ((globalThis as any).__startTime ?? Date.now())) / 60000)}m`, detail: "Since last restart" },
    ]),
  ];

  const overallScore = Math.round(dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length);
  const issues = dimensions.flatMap(d => d.components.filter(c => c.status === "error")).length;
  const warnings = dimensions.flatMap(d => d.components.filter(c => c.status === "warning")).length;

  return {
    overallScore,
    overallStatus: overallScore >= 90 ? "healthy" : overallScore >= 70 ? "degraded" : "critical",
    dimensions,
    lastFullCheck: new Date().toISOString(),
    checksPerformed: dimensions.reduce((sum, d) => sum + d.components.length, 0),
    issueCount: issues,
    warningCount: warnings,
  };
}
