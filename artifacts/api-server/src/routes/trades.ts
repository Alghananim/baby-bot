import { Router, type IRouter } from "express";
import { GetTradesResponse, GetTradeByIdResponse } from "@workspace/api-zod";

const trades = [
  { id: "t1", asset: "gold" as const, direction: "long" as const, status: "open" as const, entryPrice: 2318.50, currentPrice: 2325.80, profitLoss: 730, profitLossPercent: 0.31, entryReason: "Structural support confirmed at $2,315 with momentum alignment from 3 minds", supportingMinds: ["Structural Analyst", "Pattern Detective", "Timing Oracle"], opposingMinds: [], confidenceAtEntry: 82, executionMode: "supervised" as const, entryTime: new Date(Date.now() - 18 * 3600000), size: 1.0, stopLoss: 2298.00, takeProfit: 2355.00 },
  { id: "t2", asset: "oil" as const, direction: "long" as const, status: "open" as const, entryPrice: 78.35, currentPrice: 79.12, profitLoss: 770, profitLossPercent: 0.98, entryReason: "Supply disruption signals confirmed by Geopolitical Monitor with momentum support", supportingMinds: ["Geopolitical Monitor", "Momentum Tracker", "Execution Strategist"], opposingMinds: ["Sentiment Reader"], confidenceAtEntry: 76, executionMode: "supervised" as const, entryTime: new Date(Date.now() - 6 * 3600000), size: 0.5, stopLoss: 77.20, takeProfit: 82.40 },
  { id: "t3", asset: "gold" as const, direction: "long" as const, status: "closed" as const, entryPrice: 2285.00, exitPrice: 2341.20, profitLoss: 5620, profitLossPercent: 2.46, entryReason: "Breakout above $2,280 resistance with full mind consensus", exitReason: "Bearish divergence detected — Risk Sentinel recommended protective exit", supportingMinds: ["Structural Analyst", "Momentum Tracker", "Macro Strategist"], opposingMinds: [], confidenceAtEntry: 91, executionMode: "autonomous" as const, entryTime: new Date(Date.now() - 5 * 86400000), exitTime: new Date(Date.now() - 2 * 86400000), size: 1.0, reviewSummary: "Excellent trade execution. Entry timing was optimal. Exit could have been 0.5% higher but risk management was appropriate." },
  { id: "t4", asset: "oil" as const, direction: "short" as const, status: "closed" as const, entryPrice: 81.20, exitPrice: 78.90, profitLoss: 2300, profitLossPercent: 2.83, entryReason: "Overbought conditions with sentiment crowding — contrarian short setup", exitReason: "Target reached at $78.90 support level", supportingMinds: ["Sentiment Reader", "Volatility Guardian"], opposingMinds: ["Geopolitical Monitor"], confidenceAtEntry: 74, executionMode: "supervised" as const, entryTime: new Date(Date.now() - 8 * 86400000), exitTime: new Date(Date.now() - 6 * 86400000), size: 0.8, reviewSummary: "Good contrarian trade. Sentiment overcrowding signal was accurate. Exit was well-timed." },
  { id: "t5", asset: "gold" as const, direction: "short" as const, status: "closed" as const, entryPrice: 2350.00, exitPrice: 2358.00, profitLoss: -800, profitLossPercent: -0.34, entryReason: "Resistance rejection at $2,350 with momentum fading", exitReason: "Stop loss hit — unexpected Fed commentary reversed price action", supportingMinds: ["Momentum Tracker"], opposingMinds: ["Macro Strategist", "Structural Analyst"], confidenceAtEntry: 62, executionMode: "supervised" as const, entryTime: new Date(Date.now() - 12 * 86400000), exitTime: new Date(Date.now() - 11 * 86400000), size: 0.5, reviewSummary: "Loss contained within risk parameters. Low confidence entry — lesson: avoid trades below 70% confidence threshold." },
  { id: "t6", asset: "oil" as const, direction: "long" as const, status: "paper" as const, entryPrice: 79.50, currentPrice: 79.12, profitLoss: -190, profitLossPercent: -0.48, entryReason: "Testing new supply-demand imbalance model", supportingMinds: ["Execution Strategist"], opposingMinds: [], confidenceAtEntry: 65, executionMode: "supervised" as const, entryTime: new Date(Date.now() - 2 * 86400000), size: 1.0, stopLoss: 78.00, takeProfit: 83.00 },
  { id: "t7", asset: "gold" as const, direction: "long" as const, status: "advisory" as const, entryPrice: 2335.00, profitLoss: 0, entryReason: "Ascending triangle breakout scenario — waiting for confirmation above $2,345", supportingMinds: ["Pattern Detective", "Structural Analyst"], opposingMinds: ["Volatility Guardian"], confidenceAtEntry: 71, executionMode: "manual" as const, entryTime: new Date(), size: 1.0, stopLoss: 2310.00, takeProfit: 2380.00 },
];

const router: IRouter = Router();

router.get("/trades", (req, res) => {
  let filtered = trades;
  if (req.query.status) filtered = filtered.filter(t => t.status === req.query.status);
  if (req.query.asset) filtered = filtered.filter(t => t.asset === req.query.asset);
  const closedTrades = trades.filter(t => t.status === "closed");
  const totalPL = closedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0);
  const wins = closedTrades.filter(t => (t.profitLoss || 0) > 0).length;
  const data = GetTradesResponse.parse({
    trades: filtered,
    totalProfitLoss: totalPL,
    winRate: closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0,
    openCount: trades.filter(t => t.status === "open").length,
    closedCount: closedTrades.length,
  });
  res.json(data);
});

router.get("/trades/:tradeId", (req, res) => {
  const trade = trades.find(t => t.id === req.params.tradeId);
  if (!trade) { res.status(404).json({ error: "Trade not found" }); return; }
  const data = GetTradeByIdResponse.parse(trade);
  res.json(data);
});

export default router;
