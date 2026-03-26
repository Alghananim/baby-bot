import { Router } from "express";
import { submitPaperOrder, getPaperTradingDashboard } from "../services/paper-trading-engine";

const router = Router();

router.get("/dashboard", async (req, res) => {
  try {
    const dashboard = await getPaperTradingDashboard();
    if (!dashboard) return res.status(503).json({ error: "Database unavailable" });
    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ error: "Failed to get paper trading dashboard" });
  }
});

router.post("/order", async (req, res) => {
  try {
    const { symbol, asset, side, quantity, orderType, limitPrice, stopLoss, takeProfit, strategyName } = req.body;

    if (!symbol || !asset || !side || !quantity) {
      return res.status(400).json({ error: "Missing required fields: symbol, asset, side, quantity" });
    }

    if (!["gold", "oil"].includes(asset)) {
      return res.status(400).json({ error: "Asset must be 'gold' or 'oil'" });
    }

    if (!["buy", "sell"].includes(side)) {
      return res.status(400).json({ error: "Side must be 'buy' or 'sell'" });
    }

    if (typeof quantity !== "number" || quantity <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive number" });
    }

    const result = await submitPaperOrder({
      symbol,
      asset,
      side,
      quantity,
      orderType: orderType || "market",
      limitPrice,
      stopLoss,
      takeProfit,
      strategyName,
      correlationId: (req as any).correlationId,
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to submit paper order" });
  }
});

export default router;
