export type DecisionOutcome = "approved" | "refused" | "delayed" | "blocked" | "frozen";
export type DecisionStage =
  | "idle"
  | "monitoring"
  | "watchingSetup"
  | "awaitingSourceConfirmation"
  | "awaitingTechnicalConfirmation"
  | "awaitingTimingConfirmation"
  | "underReview"
  | "approvedAdvisory"
  | "approvedPaper"
  | "approvedLive"
  | "delayed"
  | "blocked"
  | "riskRejected"
  | "frozen"
  | "postTradeReview";

export interface DecisionRecord {
  id: string;
  timestamp: string;
  asset: "gold" | "oil" | "both";
  stage: DecisionStage;
  outcome: DecisionOutcome;
  direction: "long" | "short" | "none";
  summary: string;
  reasoning: string;
  alignedMinds: string[];
  opposedMinds: string[];
  confidenceScore: number;
  riskScore: number;
  sourceQualityScore: number;
  coordinationScore: number;
  executionMode: "advisory" | "paper" | "supervised" | "autonomous";
  reviewNotes?: string;
}

export interface DecisionState {
  currentStage: DecisionStage;
  lastDecision: DecisionRecord | null;
  recentDecisions: DecisionRecord[];
  totalDecisions: number;
  approvalRate: number;
  averageConfidence: number;
  pendingSetups: number;
}

const decisions: DecisionRecord[] = [
  {
    id: "d1",
    timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
    asset: "gold",
    stage: "approvedLive",
    outcome: "approved",
    direction: "long",
    summary: "Entered Gold long at $3,038 on structural support confirmation",
    reasoning: "DXY weakness confirmed by 3 independent sources. Macro Structure Mind and Yield Curve Monitor both showing bullish alignment. Order Book Flow detected deep liquidity pool at $3,020. Risk Manager approved with 1.8% capital allocation. Timing confirmed by Entry & Timing Mind with optimal 15m window.",
    alignedMinds: ["Macro Structure", "Order Book Flow", "Yield Curve Monitor", "Gold Specialist"],
    opposedMinds: ["Sentiment Analyzer"],
    confidenceScore: 91,
    riskScore: 18,
    sourceQualityScore: 96,
    coordinationScore: 88,
    executionMode: "supervised",
  },
  {
    id: "d2",
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    asset: "oil",
    stage: "riskRejected",
    outcome: "refused",
    direction: "short",
    summary: "Oil short entry blocked — volatility regime too dangerous",
    reasoning: "Volatility Engine classified current regime as 'high-risk transitional'. Implied volatility in WTI options exceeded 2x normal threshold. Risk Management Mind exercised hard veto. Liquidity & Volatility Mind confirmed thin order book depth during Asian session.",
    alignedMinds: ["Technical Analysis", "Pattern Recognition"],
    opposedMinds: ["Risk Management", "Volatility Engine", "Liquidity & Volatility"],
    confidenceScore: 62,
    riskScore: 74,
    sourceQualityScore: 88,
    coordinationScore: 45,
    executionMode: "supervised",
    reviewNotes: "Setup was technically valid but risk conditions were unacceptable. Correct refusal.",
  },
  {
    id: "d3",
    timestamp: new Date(Date.now() - 8 * 3600000).toISOString(),
    asset: "gold",
    stage: "postTradeReview",
    outcome: "approved",
    direction: "long",
    summary: "Closed Gold long at $3,050 — Take Profit hit",
    reasoning: "Original entry at $3,025 based on ascending triangle breakout. Take Profit at $3,050 reached within 4 hours. Momentum Tracker confirmed exhaustion near resistance. Exited cleanly with +$5,000.",
    alignedMinds: ["Macro Structure", "Pattern Recognition", "Execution Algo"],
    opposedMinds: [],
    confidenceScore: 94,
    riskScore: 12,
    sourceQualityScore: 98,
    coordinationScore: 95,
    executionMode: "autonomous",
    reviewNotes: "Clean execution. Could have held for additional +$8 but discipline maintained.",
  },
  {
    id: "d4",
    timestamp: new Date(Date.now() - 24 * 3600000).toISOString(),
    asset: "oil",
    stage: "delayed",
    outcome: "delayed",
    direction: "long",
    summary: "Oil long setup delayed — awaiting EIA inventory data",
    reasoning: "Technical setup was valid with ascending channel support at $69.50. However, EIA weekly inventory report due in 6 hours. Source Verification Mind flagged that pre-EIA entries have 34% higher failure rate. Decision: delay entry until data confirmation.",
    alignedMinds: ["Technical Analysis", "Oil Specialist"],
    opposedMinds: ["Source Verification", "Coordination"],
    confidenceScore: 72,
    riskScore: 35,
    sourceQualityScore: 78,
    coordinationScore: 55,
    executionMode: "supervised",
  },
];

export function getDecisionState(): DecisionState {
  const approved = decisions.filter(d => d.outcome === "approved").length;

  return {
    currentStage: "monitoring",
    lastDecision: decisions[0] ?? null,
    recentDecisions: decisions,
    totalDecisions: decisions.length + 42,
    approvalRate: Math.round((approved / decisions.length) * 100),
    averageConfidence: Math.round(decisions.reduce((sum, d) => sum + d.confidenceScore, 0) / decisions.length),
    pendingSetups: 1,
  };
}

export function getLastDecision(): DecisionRecord | null {
  return decisions[0] ?? null;
}
