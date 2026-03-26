import { Router, type IRouter } from "express";
import { GetMarketDataResponse } from "@workspace/api-zod";
import { getBothQuotes } from "../services/finnhub.js";
import { recordMarketFetch } from "../services/heartbeat.js";

const router: IRouter = Router();

const MOCK_GOLD = {
  asset: "gold" as const,
  currentPrice: 2325.80,
  change24h: 7.30,
  changePercent24h: 0.31,
  structuralBias: "neutral" as const,
  regimeClassification: "Consolidation — Range-Bound Accumulation",
  volatilityState: "moderate" as const,
  liquidityState: "normal" as const,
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
};

const MOCK_OIL = {
  asset: "oil" as const,
  currentPrice: 79.12,
  change24h: 1.45,
  changePercent24h: 1.87,
  structuralBias: "bullish" as const,
  regimeClassification: "Supply-Driven Rally — Momentum Phase",
  volatilityState: "high" as const,
  liquidityState: "normal" as const,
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
};

function deriveBias(changePercent: number): "bullish" | "bearish" | "neutral" {
  if (changePercent > 0.5) return "bullish";
  if (changePercent < -0.5) return "bearish";
  return "neutral";
}

function deriveVolatility(high: number, low: number, price: number): "low" | "moderate" | "high" {
  const range = ((high - low) / price) * 100;
  if (range > 2) return "high";
  if (range > 0.8) return "moderate";
  return "low";
}

router.get("/market", async (_req, res) => {
  try {
    const { gold: goldLive, oil: oilLive } = await getBothQuotes();

    const goldData = goldLive ? {
      ...MOCK_GOLD,
      currentPrice: goldLive.currentPrice,
      change24h: goldLive.change24h,
      changePercent24h: goldLive.changePercent24h,
      structuralBias: deriveBias(goldLive.changePercent24h),
      volatilityState: deriveVolatility(goldLive.high, goldLive.low, goldLive.currentPrice),
    } : MOCK_GOLD;

    const oilData = oilLive ? {
      ...MOCK_OIL,
      currentPrice: oilLive.currentPrice,
      change24h: oilLive.change24h,
      changePercent24h: oilLive.changePercent24h,
      structuralBias: deriveBias(oilLive.changePercent24h),
      volatilityState: deriveVolatility(oilLive.high, oilLive.low, oilLive.currentPrice),
    } : MOCK_OIL;

    recordMarketFetch();

    const data = GetMarketDataResponse.parse({
      gold: goldData,
      oil: oilData,
      lastUpdate: new Date(),
    });

    res.json(data);
  } catch (err) {
    console.error("Market data error, returning mock data:", err);
    const data = GetMarketDataResponse.parse({
      gold: MOCK_GOLD,
      oil: MOCK_OIL,
      lastUpdate: new Date(),
    });
    res.json(data);
  }
});

export default router;
