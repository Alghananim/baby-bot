export type ExecutionGate = "open" | "soft_block" | "hard_block" | "frozen";

export interface PreTradeCheck {
  name: string;
  passed: boolean;
  required: boolean;
  detail: string;
  checkedAt: string;
}

export interface ExecutionSafetyReport {
  timestamp: string;
  gateStatus: ExecutionGate;
  overallSafe: boolean;
  preTradeChecks: PreTradeCheck[];
  slippageEstimate: number;
  spreadCurrent: number;
  spreadThreshold: number;
  liquidityDepth: number;
  liquidityMinimum: number;
  executionLatencyMs: number;
  maxAcceptableLatencyMs: number;
  recentExecutionQuality: number;
  orderTypes: { type: string; available: boolean; recommended: boolean }[];
  circuitBreakers: { name: string; triggered: boolean; threshold: string; current: string }[];
  lastExecutionTime: string;
  totalExecutionsToday: number;
  failedExecutionsToday: number;
}

export function getExecutionSafety(): ExecutionSafetyReport {
  return {
    timestamp: new Date().toISOString(),
    gateStatus: "open",
    overallSafe: true,
    preTradeChecks: [
      { name: "Risk Budget Available", passed: true, required: true, detail: "3.8% of 5.0% risk budget used", checkedAt: new Date().toISOString() },
      { name: "Position Size Within Limits", passed: true, required: true, detail: "Proposed 1.0 lot ≤ 2.0 lot max", checkedAt: new Date().toISOString() },
      { name: "Daily Trade Count", passed: true, required: true, detail: "3 of 10 daily trades used", checkedAt: new Date().toISOString() },
      { name: "Source Confirmation", passed: true, required: true, detail: "4 of 6 required sources confirmed", checkedAt: new Date().toISOString() },
      { name: "Mind Consensus", passed: true, required: true, detail: "8 of 12 minds aligned (minimum 6)", checkedAt: new Date().toISOString() },
      { name: "Spread Check", passed: true, required: true, detail: "Current spread 0.12% ≤ 0.25% max", checkedAt: new Date().toISOString() },
      { name: "Liquidity Check", passed: true, required: true, detail: "Market depth adequate for proposed size", checkedAt: new Date().toISOString() },
      { name: "Volatility Gate", passed: true, required: false, detail: "Current vol 35% — within normal range", checkedAt: new Date().toISOString() },
      { name: "Correlation Check", passed: true, required: false, detail: "No correlated position conflicts", checkedAt: new Date().toISOString() },
      { name: "Time Window", passed: true, required: false, detail: "Within optimal trading hours", checkedAt: new Date().toISOString() },
    ],
    slippageEstimate: 0.08,
    spreadCurrent: 0.12,
    spreadThreshold: 0.25,
    liquidityDepth: 85,
    liquidityMinimum: 50,
    executionLatencyMs: 45,
    maxAcceptableLatencyMs: 200,
    recentExecutionQuality: 94,
    orderTypes: [
      { type: "Market", available: true, recommended: false },
      { type: "Limit", available: true, recommended: true },
      { type: "Stop-Limit", available: true, recommended: false },
      { type: "Trailing Stop", available: true, recommended: true },
      { type: "OCO (One-Cancels-Other)", available: true, recommended: false },
      { type: "Iceberg", available: false, recommended: false },
    ],
    circuitBreakers: [
      { name: "Flash Crash Detector", triggered: false, threshold: "3% move in 1 minute", current: "0.02% in last minute" },
      { name: "Liquidity Drain", triggered: false, threshold: "60% depth reduction", current: "Normal depth" },
      { name: "Spread Blow-out", triggered: false, threshold: "5x normal spread", current: "1.1x normal" },
      { name: "Consecutive Loss Limit", triggered: false, threshold: "3 consecutive losses", current: "0 consecutive" },
      { name: "Daily Drawdown Limit", triggered: false, threshold: "5% daily drawdown", current: "1.2% drawdown" },
    ],
    lastExecutionTime: new Date(Date.now() - 4 * 3600000).toISOString(),
    totalExecutionsToday: 3,
    failedExecutionsToday: 0,
  };
}
