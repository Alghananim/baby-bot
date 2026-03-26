export type RiskLevel = "low" | "moderate" | "elevated" | "high" | "critical";

export interface PositionRisk {
  asset: "gold" | "oil";
  direction: "long" | "short" | "none";
  size: number;
  entryPrice: number;
  currentPrice: number;
  unrealizedPnl: number;
  stopLoss: number;
  takeProfit: number;
  maxLoss: number;
  riskRewardRatio: number;
  timeInPosition: string;
  trailingStopActive: boolean;
}

export interface RiskDimension {
  name: string;
  level: RiskLevel;
  score: number;
  description: string;
  limit: number;
  current: number;
  unit: string;
}

export interface RiskReport {
  timestamp: string;
  overallRisk: RiskLevel;
  overallScore: number;
  capitalAtRisk: number;
  capitalAtRiskPercent: number;
  maxDrawdownToday: number;
  maxDrawdownAllowed: number;
  dailyPnl: number;
  dailyPnlPercent: number;
  positions: PositionRisk[];
  dimensions: RiskDimension[];
  safetyChecks: { name: string; passed: boolean; detail: string }[];
  lastRiskAssessment: string;
}

export function getRiskReport(): RiskReport {
  return {
    timestamp: new Date().toISOString(),
    overallRisk: "moderate",
    overallScore: 38,
    capitalAtRisk: 4850,
    capitalAtRiskPercent: 3.8,
    maxDrawdownToday: 1.2,
    maxDrawdownAllowed: 5.0,
    dailyPnl: 285,
    dailyPnlPercent: 0.23,
    positions: [
      {
        asset: "gold", direction: "long", size: 1.0, entryPrice: 3032, currentPrice: 3039,
        unrealizedPnl: 700, stopLoss: 3015, takeProfit: 3080, maxLoss: 1700,
        riskRewardRatio: 2.4, timeInPosition: "4h 22m", trailingStopActive: true,
      },
    ],
    dimensions: [
      { name: "Position Exposure", level: "moderate", score: 42, description: "Single gold long within limits", limit: 10, current: 3.8, unit: "% of capital" },
      { name: "Concentration Risk", level: "low", score: 20, description: "Only gold exposed — no oil position", limit: 50, current: 100, unit: "% in single asset" },
      { name: "Correlation Risk", level: "low", score: 15, description: "No correlated positions open", limit: 0.8, current: 0, unit: "correlation coefficient" },
      { name: "Volatility Exposure", level: "moderate", score: 45, description: "Gold IV at normal levels. Oil IV elevated but no position.", limit: 100, current: 35, unit: "% of max vol" },
      { name: "Liquidity Risk", level: "low", score: 10, description: "Deep gold liquidity. Position size < 0.1% of daily volume.", limit: 1, current: 0.08, unit: "% of daily volume" },
      { name: "Time Risk", level: "moderate", score: 55, description: "Position held 4+ hours. Overnight risk approaching.", limit: 24, current: 4.4, unit: "hours" },
      { name: "Drawdown Buffer", level: "low", score: 18, description: "3.8% remaining before daily limit hit", limit: 5, current: 1.2, unit: "% drawdown used" },
    ],
    safetyChecks: [
      { name: "Stop Loss Set", passed: true, detail: "All positions have stop losses" },
      { name: "Max Position Size", passed: true, detail: "1.0 lot within 2.0 lot limit" },
      { name: "Max Daily Trades", passed: true, detail: "3 of 10 daily trades used" },
      { name: "Drawdown Limit", passed: true, detail: "1.2% of 5.0% daily drawdown used" },
      { name: "Correlation Limit", passed: true, detail: "No correlated positions" },
      { name: "Risk Ceiling", passed: true, detail: "3.8% exposure below 5.0% ceiling" },
      { name: "Emergency System", passed: true, detail: "Emergency freeze available and tested" },
    ],
    lastRiskAssessment: new Date().toISOString(),
  };
}
