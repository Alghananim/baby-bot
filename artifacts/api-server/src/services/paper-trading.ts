export type PaperTradeStatus = "open" | "closed" | "cancelled";

export interface PaperTrade {
  id: string;
  asset: "gold" | "oil";
  direction: "long" | "short";
  size: number;
  entryPrice: number;
  currentPrice: number;
  stopLoss: number;
  takeProfit: number;
  profitLoss: number;
  profitLossPercent: number;
  status: PaperTradeStatus;
  entryTime: string;
  exitTime?: string;
  exitPrice?: number;
  entryReason: string;
  exitReason?: string;
  mindAlignment: number;
  slippage: number;
}

export interface PaperTradingDashboard {
  timestamp: string;
  enabled: boolean;
  totalPaperTrades: number;
  openPositions: number;
  closedPositions: number;
  winRate: number;
  totalReturn: number;
  totalReturnPercent: number;
  paperCapital: number;
  currentEquity: number;
  maxDrawdown: number;
  trades: PaperTrade[];
  comparisonToLive: {
    paperWinRate: number;
    liveWinRate: number;
    paperReturn: number;
    liveReturn: number;
    divergence: number;
    notes: string;
  };
}

export function getPaperDashboard(): PaperTradingDashboard {
  return {
    timestamp: new Date().toISOString(),
    enabled: true,
    totalPaperTrades: 28,
    openPositions: 2,
    closedPositions: 26,
    winRate: 67.9,
    totalReturn: 8420,
    totalReturnPercent: 8.42,
    paperCapital: 100000,
    currentEquity: 108420,
    maxDrawdown: 4.8,
    trades: [
      {
        id: "pt-1", asset: "gold", direction: "long", size: 1.0,
        entryPrice: 3025, currentPrice: 3039, stopLoss: 3010, takeProfit: 3070,
        profitLoss: 1400, profitLossPercent: 0.46, status: "open",
        entryTime: new Date(Date.now() - 5 * 3600000).toISOString(),
        entryReason: "Trend following signal — ascending triangle breakout confirmed by 8 minds",
        mindAlignment: 88, slippage: 0.05,
      },
      {
        id: "pt-2", asset: "oil", direction: "long", size: 0.5,
        entryPrice: 69.80, currentPrice: 70.30, stopLoss: 68.50, takeProfit: 73.00,
        profitLoss: 250, profitLossPercent: 0.72, status: "open",
        entryTime: new Date(Date.now() - 2 * 3600000).toISOString(),
        entryReason: "Supply disruption catalyst — geopolitical risk elevated",
        mindAlignment: 72, slippage: 0.08,
      },
      {
        id: "pt-3", asset: "gold", direction: "long", size: 1.0,
        entryPrice: 3005, currentPrice: 3005, stopLoss: 2990, takeProfit: 3040,
        profitLoss: 3500, profitLossPercent: 1.16, status: "closed",
        entryTime: new Date(Date.now() - 24 * 3600000).toISOString(),
        exitTime: new Date(Date.now() - 18 * 3600000).toISOString(),
        exitPrice: 3040, exitReason: "Take profit hit",
        entryReason: "Support bounce with strong technical confirmation",
        mindAlignment: 92, slippage: 0.03,
      },
    ],
    comparisonToLive: {
      paperWinRate: 67.9,
      liveWinRate: 68.5,
      paperReturn: 8.42,
      liveReturn: 12.45,
      divergence: 4.03,
      notes: "Paper trading underperforming live by 4.03% — likely due to more conservative entries in paper mode. Execution quality similar.",
    },
  };
}
