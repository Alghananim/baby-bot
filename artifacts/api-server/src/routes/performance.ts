import { Router, type IRouter } from "express";
import { GetPerformanceResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/performance", (_req, res) => {
  const equityCurve = [];
  let value = 100000;
  for (let i = 90; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000);
    value += (Math.random() - 0.42) * 800;
    value = Math.max(value, 95000);
    equityCurve.push({ date: date.toISOString().split("T")[0], value: Math.round(value) });
  }

  const data = GetPerformanceResponse.parse({
    totalReturn: 12450,
    totalReturnPercent: 12.45,
    winRate: 68.5,
    totalTrades: 54,
    profitableTrades: 37,
    losingTrades: 17,
    averageWin: 1850,
    averageLoss: -720,
    bestTrade: 5620,
    worstTrade: -1200,
    sharpeRatio: 1.82,
    maxDrawdown: 4.2,
    goldPerformance: { totalReturn: 7200, winRate: 71.4, totalTrades: 28 },
    oilPerformance: { totalReturn: 5250, winRate: 65.4, totalTrades: 26 },
    equityCurve,
    period: "all",
  });
  res.json(data);
});

export default router;
