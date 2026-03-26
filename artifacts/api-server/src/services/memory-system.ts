export type LessonCategory = "entry" | "exit" | "risk" | "timing" | "psychology" | "source" | "pattern" | "regime";
export type LessonPriority = "critical" | "high" | "medium" | "low";

export interface Lesson {
  id: string;
  timestamp: string;
  category: LessonCategory;
  priority: LessonPriority;
  title: string;
  insight: string;
  evidence: string;
  applicableAssets: ("gold" | "oil")[];
  timesApplied: number;
  successRate: number;
  source: string;
  reviewedByProfessor: boolean;
}

export interface PatternMemory {
  id: string;
  name: string;
  asset: "gold" | "oil" | "both";
  occurrences: number;
  winRate: number;
  avgProfit: number;
  lastSeen: string;
  confidence: number;
  description: string;
}

export interface MemoryReport {
  timestamp: string;
  totalLessons: number;
  criticalLessons: number;
  totalPatterns: number;
  highConfidencePatterns: number;
  driftDetected: boolean;
  driftScore: number;
  lastCalibration: string;
  nextCalibrationDue: string;
  lessons: Lesson[];
  patterns: PatternMemory[];
  improvementAreas: string[];
}

export function getMemoryReport(): MemoryReport {
  return {
    timestamp: new Date().toISOString(),
    totalLessons: 47,
    criticalLessons: 3,
    totalPatterns: 23,
    highConfidencePatterns: 8,
    driftDetected: false,
    driftScore: 4.2,
    lastCalibration: new Date(Date.now() - 2 * 86400000).toISOString(),
    nextCalibrationDue: new Date(Date.now() + 5 * 86400000).toISOString(),
    lessons: [
      { id: "l1", timestamp: new Date(Date.now() - 86400000).toISOString(), category: "exit", priority: "critical",
        title: "Early exits preserve capital in high-volatility oil",
        insight: "When oil implied volatility exceeds 1.5x normal, reduce profit targets by 30% and tighten stops by 20%. Historical win rate improves from 55% to 72%.",
        evidence: "Based on 14 trades during high-vol periods. 9 of 14 would have been profitable with adjusted targets vs 8 of 14 with standard targets.",
        applicableAssets: ["oil"], timesApplied: 6, successRate: 83, source: "Learning & Memory Mind", reviewedByProfessor: true,
      },
      { id: "l2", timestamp: new Date(Date.now() - 3 * 86400000).toISOString(), category: "entry", priority: "high",
        title: "Pre-NY session liquidity grabs create false breakouts in gold",
        insight: "Gold frequently shows false breakouts in the 30 minutes before NY open. Wait for NY open confirmation before entering breakout trades.",
        evidence: "11 of 16 pre-NY gold breakouts reversed within first hour of NY session. Only 3 of 16 were genuine.",
        applicableAssets: ["gold"], timesApplied: 4, successRate: 75, source: "Pattern Detective", reviewedByProfessor: true,
      },
      { id: "l3", timestamp: new Date(Date.now() - 5 * 86400000).toISOString(), category: "timing", priority: "high",
        title: "OPEC meeting days — avoid oil entries 4 hours before announcement",
        insight: "Liquidity thins and spreads widen before OPEC announcements. Entry quality degrades significantly.",
        evidence: "7 entries during OPEC windows had average slippage of 0.35% vs normal 0.08%.",
        applicableAssets: ["oil"], timesApplied: 2, successRate: 100, source: "Oil Specialist", reviewedByProfessor: true,
      },
      { id: "l4", timestamp: new Date(Date.now() - 7 * 86400000).toISOString(), category: "risk", priority: "medium",
        title: "Trailing stops outperform fixed stops in trending gold regimes",
        insight: "During confirmed gold uptrends, trailing stops at 1.2x ATR capture 23% more profit than fixed stops.",
        evidence: "Backtested across 32 trending gold periods. Trailing: avg +2.8%, Fixed: avg +2.3%.",
        applicableAssets: ["gold"], timesApplied: 8, successRate: 87, source: "Risk Management", reviewedByProfessor: false,
      },
    ],
    patterns: [
      { id: "p1", name: "Gold Pre-Fed Compression", asset: "gold", occurrences: 12, winRate: 75, avgProfit: 0.8, lastSeen: new Date(Date.now() - 14 * 86400000).toISOString(), confidence: 82, description: "Gold compresses into tight range 24h before Fed decisions, then breaks out directionally" },
      { id: "p2", name: "Oil Inventory Draw Spike", asset: "oil", occurrences: 18, winRate: 67, avgProfit: 0.5, lastSeen: new Date(Date.now() - 7 * 86400000).toISOString(), confidence: 74, description: "Larger-than-expected EIA draws cause immediate spike followed by 60% retracement" },
      { id: "p3", name: "Gold-DXY Divergence Entry", asset: "gold", occurrences: 8, winRate: 88, avgProfit: 1.2, lastSeen: new Date(Date.now() - 3 * 86400000).toISOString(), confidence: 91, description: "When gold rises while DXY also rises (unusual), gold continuation is strong" },
      { id: "p4", name: "Oil Asia Session Reversal", asset: "oil", occurrences: 15, winRate: 60, avgProfit: 0.3, lastSeen: new Date(Date.now() - 5 * 86400000).toISOString(), confidence: 62, description: "Oil moves during Asia session frequently reverse at London open" },
    ],
    improvementAreas: [
      "Exit timing on oil positions needs refinement — holding too long in 35% of cases",
      "Source conflict resolution speed — average 4.2 hours, target 2 hours",
      "Gold support/resistance level identification accuracy — currently 78%, target 85%",
    ],
  };
}
