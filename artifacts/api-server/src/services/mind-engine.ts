export type MindStatus = "active" | "alert" | "resting" | "blocked" | "degraded" | "learning";

export interface MindProfile {
  id: string;
  name: string;
  role: string;
  number: number;
  asset: "gold" | "oil" | "both";
  status: MindStatus;
  health: number;
  confidence: number;
  influenceWeight: number;
  hasVetoPower: boolean;
  reasoningSummary: string;
  lastUpdate: string;
  falsePositiveRate: number;
  falseRejectionRate: number;
  totalSignals: number;
  accurateSignals: number;
  performanceScore: number;
  currentFocus: string;
  recentActions: string[];
}

export interface MindCoordinationReport {
  overallCoherence: number;
  consensusLevel: "strong" | "moderate" | "weak" | "divided";
  conflictCount: number;
  activeMinds: number;
  totalMinds: number;
  goldConsensus: { bias: "bullish" | "bearish" | "neutral"; strength: number; alignedMinds: string[] };
  oilConsensus: { bias: "bullish" | "bearish" | "neutral"; strength: number; alignedMinds: string[] };
  minds: MindProfile[];
  conflicts: MindConflict[];
}

export interface MindConflict {
  mindA: string;
  mindB: string;
  asset: "gold" | "oil" | "both";
  description: string;
  severity: "minor" | "moderate" | "major";
  resolutionStrategy: string;
}

const minds: MindProfile[] = [
  {
    id: "mind-1", name: "News Intelligence", role: "Ingest, classify, and score financial news events", number: 1,
    asset: "both", status: "active", health: 98, confidence: 88, influenceWeight: 1.2, hasVetoPower: false,
    reasoningSummary: "Processing Red Sea disruption signals. High-impact event detected for oil. Fed rhetoric bearish for gold short-term.",
    lastUpdate: new Date(Date.now() - 120000).toISOString(), falsePositiveRate: 5.2, falseRejectionRate: 2.1,
    totalSignals: 340, accurateSignals: 312, performanceScore: 91.8, currentFocus: "Geopolitical supply risk assessment",
    recentActions: ["Classified Fed statement as high-impact bearish for gold", "Flagged Red Sea disruption as bullish oil catalyst"],
  },
  {
    id: "mind-2", name: "Source Verification", role: "Validate source credibility, freshness, and conflicts", number: 2,
    asset: "both", status: "active", health: 100, confidence: 95, influenceWeight: 1.0, hasVetoPower: false,
    reasoningSummary: "All primary sources verified. 1 conflict detected between Reuters and NLP Engine on oil sentiment. Dark Pool Scanner degraded.",
    lastUpdate: new Date(Date.now() - 30000).toISOString(), falsePositiveRate: 1.8, falseRejectionRate: 3.5,
    totalSignals: 890, accurateSignals: 865, performanceScore: 97.2, currentFocus: "Monitoring Dark Pool Scanner latency",
    recentActions: ["Detected source conflict on oil sentiment", "Downgraded Dark Pool Scanner trust score"],
  },
  {
    id: "mind-3", name: "Technical Analysis", role: "Chart patterns, structure mapping, indicator analysis", number: 3,
    asset: "both", status: "active", health: 96, confidence: 82, influenceWeight: 1.3, hasVetoPower: false,
    reasoningSummary: "Gold ascending triangle confirmed on 4H. Oil range-bound $68-$72. RSI divergence forming on gold daily.",
    lastUpdate: new Date(Date.now() - 60000).toISOString(), falsePositiveRate: 8.5, falseRejectionRate: 4.2,
    totalSignals: 520, accurateSignals: 448, performanceScore: 86.2, currentFocus: "Gold pattern completion analysis",
    recentActions: ["Identified ascending triangle on Gold 4H", "Flagged RSI overbought warning on Gold daily"],
  },
  {
    id: "mind-4", name: "Market Regime", role: "Classify current market regime and transition probability", number: 4,
    asset: "both", status: "active", health: 100, confidence: 87, influenceWeight: 1.1, hasVetoPower: false,
    reasoningSummary: "Gold in trending-up regime (high confidence). Oil in ranging regime (medium confidence, transition probability 42%).",
    lastUpdate: new Date(Date.now() - 180000).toISOString(), falsePositiveRate: 4.0, falseRejectionRate: 6.0,
    totalSignals: 180, accurateSignals: 163, performanceScore: 90.6, currentFocus: "Oil regime transition monitoring",
    recentActions: ["Confirmed gold trending-up regime", "Flagged oil transition probability increase"],
  },
  {
    id: "mind-5", name: "Liquidity & Volatility", role: "Monitor liquidity depth, spreads, volatility regime", number: 5,
    asset: "both", status: "alert", health: 92, confidence: 78, influenceWeight: 1.0, hasVetoPower: true,
    reasoningSummary: "Gold liquidity deep and stable. Oil volatility elevated — implied vol at 1.8x normal. Soft veto advisory on oil shorts.",
    lastUpdate: new Date(Date.now() - 45000).toISOString(), falsePositiveRate: 3.5, falseRejectionRate: 7.0,
    totalSignals: 420, accurateSignals: 387, performanceScore: 92.1, currentFocus: "Oil implied volatility monitoring",
    recentActions: ["Issued soft veto on oil short entries", "Confirmed deep liquidity at gold $3,020"],
  },
  {
    id: "mind-6", name: "Gold Specialist", role: "Deep XAU/USD analysis — macro, yields, DXY correlation", number: 6,
    asset: "gold", status: "active", health: 100, confidence: 91, influenceWeight: 1.5, hasVetoPower: false,
    reasoningSummary: "Bullish structural bias maintained. DXY weakness supporting. Real yields declining. Central bank buying providing floor.",
    lastUpdate: new Date(Date.now() - 90000).toISOString(), falsePositiveRate: 4.8, falseRejectionRate: 2.5,
    totalSignals: 280, accurateSignals: 258, performanceScore: 92.1, currentFocus: "DXY correlation and yield curve analysis",
    recentActions: ["Confirmed bullish gold bias with 91% confidence", "Identified central bank buying as structural support"],
  },
  {
    id: "mind-7", name: "Oil Specialist", role: "Deep WTI analysis — OPEC, inventory, geopolitical supply", number: 7,
    asset: "oil", status: "active", health: 95, confidence: 68, influenceWeight: 1.5, hasVetoPower: false,
    reasoningSummary: "Conflicted. Supply disruption bullish, but demand concerns from China PMI. Awaiting EIA confirmation and OPEC clarity.",
    lastUpdate: new Date(Date.now() - 150000).toISOString(), falsePositiveRate: 7.2, falseRejectionRate: 5.0,
    totalSignals: 245, accurateSignals: 215, performanceScore: 87.8, currentFocus: "Supply-demand balance reconciliation",
    recentActions: ["Flagged supply-demand conflict", "Recommended neutral stance pending data"],
  },
  {
    id: "mind-8", name: "Risk Management", role: "Capital preservation, exposure limits, drawdown control", number: 8,
    asset: "both", status: "active", health: 100, confidence: 99, influenceWeight: 2.0, hasVetoPower: true,
    reasoningSummary: "Overall exposure at 3.8% of capital. Within all risk parameters. Gold position healthy. Oil caution flag active.",
    lastUpdate: new Date(Date.now() - 10000).toISOString(), falsePositiveRate: 0.5, falseRejectionRate: 1.0,
    totalSignals: 620, accurateSignals: 614, performanceScore: 99.0, currentFocus: "Monitoring daily P&L against limits",
    recentActions: ["Approved gold long position within risk bounds", "Blocked oil short — volatility veto"],
  },
  {
    id: "mind-9", name: "Entry & Timing", role: "Precision entry/exit timing, order optimization", number: 9,
    asset: "both", status: "resting", health: 100, confidence: 90, influenceWeight: 1.0, hasVetoPower: false,
    reasoningSummary: "No active entry signals. Monitoring for optimal windows. Last entry was gold long 45m ago — quality score 94%.",
    lastUpdate: new Date(Date.now() - 600000).toISOString(), falsePositiveRate: 6.0, falseRejectionRate: 3.0,
    totalSignals: 156, accurateSignals: 140, performanceScore: 89.7, currentFocus: "Awaiting next setup trigger",
    recentActions: ["Confirmed optimal entry window for gold long", "Calculated position sizing for current setup"],
  },
  {
    id: "mind-10", name: "Learning & Memory", role: "Pattern learning, mistake tracking, controlled recalibration", number: 10,
    asset: "both", status: "active", health: 100, confidence: 85, influenceWeight: 0.8, hasVetoPower: false,
    reasoningSummary: "47 lessons stored. 23 patterns tracked. No drift detected. Last calibration 2 days ago. 3 improvement areas identified.",
    lastUpdate: new Date(Date.now() - 300000).toISOString(), falsePositiveRate: 2.0, falseRejectionRate: 8.0,
    totalSignals: 95, accurateSignals: 88, performanceScore: 92.6, currentFocus: "Analyzing recent false breakout patterns",
    recentActions: ["Stored lesson: early exits preserve capital in high-vol", "Identified pre-NY liquidity grab pattern"],
  },
  {
    id: "mind-11", name: "Coordination", role: "Mind alignment scoring, conflict resolution, consensus", number: 11,
    asset: "both", status: "active", health: 100, confidence: 88, influenceWeight: 1.0, hasVetoPower: false,
    reasoningSummary: "Overall coherence 88%. Gold consensus strong (7 minds bullish). Oil consensus weak (divided). 1 active conflict.",
    lastUpdate: new Date(Date.now() - 20000).toISOString(), falsePositiveRate: 3.0, falseRejectionRate: 2.0,
    totalSignals: 440, accurateSignals: 418, performanceScore: 95.0, currentFocus: "Resolving oil consensus divide",
    recentActions: ["Computed gold consensus: strong bullish", "Flagged oil consensus as weak/divided"],
  },
  {
    id: "mind-12", name: "Executive Decision", role: "Final decision synthesis — approve, refuse, delay, freeze", number: 12,
    asset: "both", status: "active", health: 100, confidence: 92, influenceWeight: 2.0, hasVetoPower: false,
    reasoningSummary: "Last decision: Approved gold long at $3,038. Current stage: Monitoring. Next review in 15 minutes. Cannot override Risk veto.",
    lastUpdate: new Date(Date.now() - 60000).toISOString(), falsePositiveRate: 2.5, falseRejectionRate: 1.5,
    totalSignals: 46, accurateSignals: 43, performanceScore: 93.5, currentFocus: "Monitoring active gold position",
    recentActions: ["Approved gold long entry", "Blocked oil short (deferred to Risk veto)"],
  },
];

const conflicts: MindConflict[] = [
  {
    mindA: "Technical Analysis", mindB: "Oil Specialist",
    asset: "oil", description: "Technical sees range-bound pattern supporting mean reversion short. Oil Specialist sees supply disruption risk preventing shorts.",
    severity: "moderate", resolutionStrategy: "Deferring to Risk Management Mind — no oil short entries until conflict resolves.",
  },
];

export function getMindCoordination(): MindCoordinationReport {
  const active = minds.filter(m => m.status === "active" || m.status === "alert").length;
  const goldBullish = minds.filter(m => (m.asset === "gold" || m.asset === "both") && m.confidence > 75).length;
  const oilBullish = minds.filter(m => (m.asset === "oil" || m.asset === "both") && m.confidence > 75).length;
  const coherence = Math.round(minds.reduce((s, m) => s + m.confidence, 0) / minds.length);

  return {
    overallCoherence: coherence,
    consensusLevel: coherence > 85 ? "strong" : coherence > 70 ? "moderate" : coherence > 55 ? "weak" : "divided",
    conflictCount: conflicts.length,
    activeMinds: active,
    totalMinds: minds.length,
    goldConsensus: {
      bias: "bullish", strength: 82,
      alignedMinds: minds.filter(m => m.asset === "gold" || m.asset === "both").filter(m => m.confidence > 70).map(m => m.name),
    },
    oilConsensus: {
      bias: "neutral", strength: 48,
      alignedMinds: minds.filter(m => m.asset === "oil" || m.asset === "both").filter(m => m.confidence > 80).map(m => m.name),
    },
    minds,
    conflicts,
  };
}

export function getMindById(id: string): MindProfile | undefined {
  return minds.find(m => m.id === id);
}
