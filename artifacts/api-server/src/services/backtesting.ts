export type BacktestStatus = "idle" | "running" | "completed" | "failed" | "queued";

export interface BacktestConfig {
  id: string;
  name: string;
  strategy: string;
  asset: "gold" | "oil" | "both";
  startDate: string;
  endDate: string;
  initialCapital: number;
  riskPerTrade: number;
  status: BacktestStatus;
}

export interface BacktestResult {
  id: string;
  config: BacktestConfig;
  completedAt: string;
  totalTrades: number;
  winRate: number;
  totalReturn: number;
  totalReturnPercent: number;
  maxDrawdown: number;
  sharpeRatio: number;
  profitFactor: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
  avgHoldTime: string;
  monthlyReturns: { month: string; returnPercent: number }[];
  equityCurve: { date: string; equity: number }[];
}

export interface BacktestDashboard {
  timestamp: string;
  runningTests: number;
  completedTests: number;
  queuedTests: number;
  recentResults: BacktestResult[];
  savedConfigs: BacktestConfig[];
  bestStrategy: { name: string; sharpe: number; winRate: number; returnPercent: number } | null;
}

export function getBacktestDashboard(): BacktestDashboard {
  const result1: BacktestResult = {
    id: "bt-1",
    config: {
      id: "bt-1", name: "Gold Trend Following v3", strategy: "trend_following",
      asset: "gold", startDate: "2024-01-01", endDate: "2025-12-31",
      initialCapital: 100000, riskPerTrade: 2, status: "completed",
    },
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    totalTrades: 156, winRate: 64.7, totalReturn: 28450, totalReturnPercent: 28.45,
    maxDrawdown: 8.2, sharpeRatio: 1.85, profitFactor: 2.12,
    avgWin: 680, avgLoss: 420, largestWin: 4200, largestLoss: 1850,
    avgHoldTime: "6h 45m",
    monthlyReturns: [
      { month: "2024-01", returnPercent: 3.2 }, { month: "2024-02", returnPercent: 1.8 },
      { month: "2024-03", returnPercent: -1.5 }, { month: "2024-04", returnPercent: 4.1 },
      { month: "2024-05", returnPercent: 2.4 }, { month: "2024-06", returnPercent: -0.8 },
    ],
    equityCurve: [],
  };

  const result2: BacktestResult = {
    id: "bt-2",
    config: {
      id: "bt-2", name: "Oil Mean Reversion", strategy: "mean_reversion",
      asset: "oil", startDate: "2024-06-01", endDate: "2025-12-31",
      initialCapital: 100000, riskPerTrade: 1.5, status: "completed",
    },
    completedAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    totalTrades: 203, winRate: 58.1, totalReturn: 15820, totalReturnPercent: 15.82,
    maxDrawdown: 11.4, sharpeRatio: 1.24, profitFactor: 1.65,
    avgWin: 420, avgLoss: 310, largestWin: 2800, largestLoss: 1400,
    avgHoldTime: "3h 20m",
    monthlyReturns: [
      { month: "2024-06", returnPercent: 2.1 }, { month: "2024-07", returnPercent: -1.2 },
      { month: "2024-08", returnPercent: 3.5 }, { month: "2024-09", returnPercent: 0.8 },
    ],
    equityCurve: [],
  };

  return {
    timestamp: new Date().toISOString(),
    runningTests: 0,
    completedTests: 2,
    queuedTests: 0,
    recentResults: [result1, result2],
    savedConfigs: [result1.config, result2.config, {
      id: "bt-3", name: "Gold Breakout Momentum", strategy: "breakout",
      asset: "gold", startDate: "2024-01-01", endDate: "2025-12-31",
      initialCapital: 100000, riskPerTrade: 2.5, status: "queued",
    }],
    bestStrategy: { name: "Gold Trend Following v3", sharpe: 1.85, winRate: 64.7, returnPercent: 28.45 },
  };
}
