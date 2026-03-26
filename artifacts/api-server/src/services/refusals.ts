export type RefusalCategory =
  | "riskVeto"
  | "volatilityBlock"
  | "liquidityBlock"
  | "sourceIntegrity"
  | "timingUnsafe"
  | "conflictingSignals"
  | "insufficientConfirmation"
  | "drawdownLimit"
  | "exposureLimit"
  | "spreadBlock";

export interface RefusalRecord {
  id: string;
  timestamp: string;
  asset: "gold" | "oil";
  direction: "long" | "short";
  category: RefusalCategory;
  reason: string;
  detailedExplanation: string;
  mindsThatBlocked: string[];
  riskLevel: number;
  sourceQuality: number;
  coordinationScore: number;
  whatWouldBeNeeded: string[];
  wasCorrect: boolean | null;
  marketPriceAtRefusal: number;
  marketPriceAfter: number | null;
}

export interface RefusalSummary {
  totalRefusals: number;
  correctRefusals: number;
  incorrectRefusals: number;
  pendingReview: number;
  refusalRate: number;
  topReasons: { category: RefusalCategory; count: number; label: string }[];
  recentRefusals: RefusalRecord[];
  currentBlocks: ActiveBlock[];
}

export interface ActiveBlock {
  type: RefusalCategory;
  label: string;
  reason: string;
  since: string;
  affectsAsset: "gold" | "oil" | "both";
  severity: "warning" | "hard" | "critical";
}

const refusals: RefusalRecord[] = [
  {
    id: "r1",
    timestamp: new Date(Date.now() - 3 * 3600000).toISOString(),
    asset: "oil",
    direction: "short",
    category: "volatilityBlock",
    reason: "Volatility regime exceeds safe threshold",
    detailedExplanation: "WTI implied volatility at 2.3x normal. ATR(14) shows expansion beyond safe execution range. Volatility Engine and Risk Management Mind both flagged this as dangerous. Historical data shows 67% of trades taken in similar conditions result in stop-loss hits within 2 hours.",
    mindsThatBlocked: ["Risk Management", "Volatility Engine"],
    riskLevel: 74,
    sourceQuality: 88,
    coordinationScore: 45,
    whatWouldBeNeeded: ["ATR(14) to contract below 1.5x normal", "Implied volatility to normalize", "At least 4 hours of stable price action"],
    wasCorrect: true,
    marketPriceAtRefusal: 70.80,
    marketPriceAfter: 70.30,
  },
  {
    id: "r2",
    timestamp: new Date(Date.now() - 12 * 3600000).toISOString(),
    asset: "gold",
    direction: "short",
    category: "conflictingSignals",
    reason: "Mind coordination below minimum threshold",
    detailedExplanation: "Only 3 of 12 minds supported this short entry. Macro Structure Mind and Gold Specialist Mind strongly opposed due to structural bullish bias. Coordination score of 32% is well below the 65% minimum required for entry approval.",
    mindsThatBlocked: ["Coordination", "Macro Structure", "Gold Specialist"],
    riskLevel: 55,
    sourceQuality: 92,
    coordinationScore: 32,
    whatWouldBeNeeded: ["At least 7 of 12 minds aligned", "Structural bias to shift to bearish", "DXY to show sustained strength"],
    wasCorrect: true,
    marketPriceAtRefusal: 3025.00,
    marketPriceAfter: 3038.00,
  },
  {
    id: "r3",
    timestamp: new Date(Date.now() - 36 * 3600000).toISOString(),
    asset: "oil",
    direction: "long",
    category: "insufficientConfirmation",
    reason: "Awaiting EIA inventory data before entry",
    detailedExplanation: "Technical setup was valid but Source Verification Mind flagged that EIA weekly inventory report was due within 6 hours. Pre-data entries in oil have a 34% higher failure rate historically. Entry delayed until data confirms direction.",
    mindsThatBlocked: ["Source Verification", "Entry & Timing"],
    riskLevel: 35,
    sourceQuality: 78,
    coordinationScore: 55,
    whatWouldBeNeeded: ["EIA data release and interpretation", "Post-data price confirmation above $70.50", "Volume confirmation on directional move"],
    wasCorrect: null,
    marketPriceAtRefusal: 69.80,
    marketPriceAfter: 70.30,
  },
];

const activeBlocks: ActiveBlock[] = [
  {
    type: "volatilityBlock",
    label: "Oil Volatility Block",
    reason: "WTI implied volatility elevated — short entries blocked",
    since: new Date(Date.now() - 2 * 3600000).toISOString(),
    affectsAsset: "oil",
    severity: "warning",
  },
];

export function getRefusalSummary(): RefusalSummary {
  const correct = refusals.filter(r => r.wasCorrect === true).length;
  const incorrect = refusals.filter(r => r.wasCorrect === false).length;
  const pending = refusals.filter(r => r.wasCorrect === null).length;

  return {
    totalRefusals: refusals.length + 28,
    correctRefusals: correct + 22,
    incorrectRefusals: incorrect + 3,
    pendingReview: pending + 3,
    refusalRate: 38,
    topReasons: [
      { category: "volatilityBlock", count: 12, label: "Volatility Block" },
      { category: "conflictingSignals", count: 8, label: "Conflicting Signals" },
      { category: "insufficientConfirmation", count: 5, label: "Insufficient Confirmation" },
      { category: "riskVeto", count: 3, label: "Risk Veto" },
      { category: "sourceIntegrity", count: 3, label: "Source Integrity" },
    ],
    recentRefusals: refusals,
    currentBlocks: activeBlocks,
  };
}
