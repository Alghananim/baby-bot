import { Router, type IRouter } from "express";
import { GetMarketDataResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/market", (_req, res) => {
  const data = GetMarketDataResponse.parse({
    gold: {
      asset: "gold",
      currentPrice: 2325.80,
      change24h: 7.30,
      changePercent24h: 0.31,
      structuralBias: "neutral",
      regimeClassification: "Consolidation — Range-Bound Accumulation",
      volatilityState: "moderate",
      liquidityState: "normal",
      keyLevels: {
        support: [2320.00, 2298.00, 2275.00, 2250.00],
        resistance: [2345.00, 2365.00, 2390.00, 2410.00],
      },
      activeScenarios: [
        "Ascending triangle breakout above $2,345 → target $2,380",
        "Support breakdown below $2,298 → target $2,275",
        "Fed dovish pivot → gold rally to $2,400+",
      ],
      pendingConfirmations: [
        "4H close above $2,335 for long entry",
        "Volume confirmation on next breakout attempt",
      ],
      blockedSetups: [
        "Short entries blocked — structural bias not bearish enough",
      ],
      mindSummary: "8 of 12 minds support neutral-to-bullish gold bias. Structural Analyst and Pattern Detective see ascending triangle. Risk Sentinel comfortable with current exposure.",
    },
    oil: {
      asset: "oil",
      currentPrice: 79.12,
      change24h: 1.45,
      changePercent24h: 1.87,
      structuralBias: "bullish",
      regimeClassification: "Supply-Driven Rally — Momentum Phase",
      volatilityState: "high",
      liquidityState: "normal",
      keyLevels: {
        support: [78.20, 77.00, 75.50, 74.00],
        resistance: [80.00, 82.40, 84.00, 86.50],
      },
      activeScenarios: [
        "Supply disruption continuation → target $82.40",
        "Demand weakness emerges → pullback to $77.00",
        "OPEC production increase → correction to $75.50",
      ],
      pendingConfirmations: [
        "Daily close above $80 for acceleration signal",
        "Inventory data confirmation from EIA",
      ],
      blockedSetups: [
        "Short entries blocked — momentum too strong for counter-trend",
      ],
      mindSummary: "Geopolitical Monitor and Momentum Tracker driving bullish oil bias. Sentiment Reader warns of crowding risk. Volatility Guardian recommends smaller position sizes.",
    },
    lastUpdate: new Date(),
  });
  res.json(data);
});

export default router;
