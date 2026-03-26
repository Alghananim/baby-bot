export interface PeriodPerformance {
  period: string;
  trades: number;
  winRate: number;
  totalReturn: number;
  returnPercent: number;
  maxDrawdown: number;
  sharpeRatio: number;
  profitFactor: number;
}

export interface PerformanceReview {
  timestamp: string;
  overallGrade: "A+" | "A" | "B+" | "B" | "C" | "D" | "F";
  overallScore: number;
  periodPerformance: PeriodPerformance[];
  assetPerformance: {
    gold: { trades: number; winRate: number; returnPercent: number; bestTrade: number; worstTrade: number; avgHoldTime: string };
    oil: { trades: number; winRate: number; returnPercent: number; bestTrade: number; worstTrade: number; avgHoldTime: string };
  };
  strengthAreas: string[];
  weaknessAreas: string[];
  recommendations: string[];
  riskMetrics: {
    maxDrawdown: number;
    avgDrawdown: number;
    recoveryTime: string;
    riskAdjustedReturn: number;
    calmarRatio: number;
    sortinoRatio: number;
  };
  mindPerformanceRanking: { name: string; accuracy: number; contribution: number }[];
  complianceScore: number;
  complianceDetails: string[];
}

export function getPerformanceReview(): PerformanceReview {
  return {
    timestamp: new Date().toISOString(),
    overallGrade: "B+",
    overallScore: 82,
    periodPerformance: [
      { period: "Today", trades: 3, winRate: 66.7, totalReturn: 285, returnPercent: 0.23, maxDrawdown: 0.8, sharpeRatio: 1.4, profitFactor: 1.8 },
      { period: "This Week", trades: 12, winRate: 75.0, totalReturn: 3240, returnPercent: 2.62, maxDrawdown: 1.5, sharpeRatio: 2.1, profitFactor: 2.4 },
      { period: "This Month", trades: 38, winRate: 68.4, totalReturn: 8950, returnPercent: 7.24, maxDrawdown: 3.2, sharpeRatio: 1.9, profitFactor: 2.1 },
      { period: "Last 3 Months", trades: 98, winRate: 65.3, totalReturn: 15420, returnPercent: 12.45, maxDrawdown: 5.1, sharpeRatio: 1.7, profitFactor: 1.9 },
      { period: "All Time", trades: 156, winRate: 68.5, totalReturn: 24800, returnPercent: 24.8, maxDrawdown: 8.2, sharpeRatio: 1.85, profitFactor: 2.12 },
    ],
    assetPerformance: {
      gold: { trades: 92, winRate: 71.7, returnPercent: 18.2, bestTrade: 4200, worstTrade: -1850, avgHoldTime: "5h 30m" },
      oil: { trades: 64, winRate: 62.5, returnPercent: 6.6, bestTrade: 2800, worstTrade: -1400, avgHoldTime: "3h 45m" },
    },
    strengthAreas: [
      "Gold trend following — consistent outperformance with 71.7% win rate",
      "Risk management discipline — max drawdown well controlled at 8.2%",
      "Entry timing quality — 94% execution quality score",
      "Source verification — strong data integrity prevents false signals",
    ],
    weaknessAreas: [
      "Oil range-bound performance — underperforming in sideways markets",
      "Exit timing — holding 35% of positions too long, leaving profit on table",
      "False breakout sensitivity — 18% of entries on breakouts that reversed",
      "Overnight position management — missing some overnight moves",
    ],
    recommendations: [
      "Tighten oil trailing stops in ranging regimes to capture more profit",
      "Implement time-based exit rules for positions held > 8 hours",
      "Add volume confirmation requirement for breakout entries",
      "Consider Asian session position management for gold",
      "Review oil specialist mind calibration — 68% confidence is below target",
    ],
    riskMetrics: {
      maxDrawdown: 8.2,
      avgDrawdown: 3.4,
      recoveryTime: "2.3 days average",
      riskAdjustedReturn: 3.02,
      calmarRatio: 3.02,
      sortinoRatio: 2.45,
    },
    mindPerformanceRanking: [
      { name: "Risk Management", accuracy: 99.0, contribution: 22 },
      { name: "Source Verification", accuracy: 97.2, contribution: 15 },
      { name: "Gold Specialist", accuracy: 92.1, contribution: 18 },
      { name: "Coordination", accuracy: 95.0, contribution: 12 },
      { name: "Executive Decision", accuracy: 93.5, contribution: 10 },
      { name: "Technical Analysis", accuracy: 86.2, contribution: 8 },
      { name: "Oil Specialist", accuracy: 87.8, contribution: 6 },
      { name: "Entry & Timing", accuracy: 89.7, contribution: 5 },
      { name: "Liquidity & Volatility", accuracy: 92.1, contribution: 4 },
    ],
    complianceScore: 98,
    complianceDetails: [
      "All trades within risk parameters — 0 violations",
      "Emergency freeze system tested and operational",
      "Professor review queue current — no overdue reviews",
      "Source integrity above 90% threshold continuously",
    ],
  };
}
