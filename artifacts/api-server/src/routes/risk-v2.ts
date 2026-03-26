import { Router } from "express";
import {
  getRiskLimits, updateRiskLimits, getSystemFrozen,
  freezeSystem, unfreezeSystem, runPreTradeCheck, getRiskDashboard,
} from "../services/risk-engine-v2";
import { getOrCreatePortfolio } from "../services/portfolio-engine";
import { recordAuditEvent } from "../services/alert-engine";

const router = Router();

router.get("/dashboard", async (req, res) => {
  try {
    const portfolio = await getOrCreatePortfolio("paper");
    if (!portfolio) return res.status(503).json({ error: "Database unavailable" });

    const dashboard = await getRiskDashboard(portfolio.id);
    if (!dashboard) return res.status(404).json({ error: "Portfolio not found" });

    res.json(dashboard);
  } catch (err) {
    res.status(500).json({ error: "Failed to get risk dashboard" });
  }
});

router.get("/limits", (_req, res) => {
  res.json(getRiskLimits());
});

router.put("/limits", async (req, res) => {
  try {
    const result = await updateRiskLimits(req.body);
    if (result.errors && result.errors.length > 0) {
      return res.status(400).json({ error: "Validation failed", errors: result.errors, limits: result.limits });
    }
    res.json(result.limits);
  } catch (err) {
    res.status(500).json({ error: "Failed to update risk limits" });
  }
});

router.get("/status", async (_req, res) => {
  try {
    res.json(await getSystemFrozen());
  } catch (err) {
    res.status(500).json({ error: "Failed to get system status" });
  }
});

router.post("/freeze", async (req, res) => {
  try {
    const { reason } = req.body;
    await freezeSystem(reason || "Manual freeze");
    await recordAuditEvent({
      category: "risk",
      action: "system_frozen",
      severity: "critical",
      description: `System frozen: ${reason || "Manual freeze"}`,
      correlationId: (req as any).correlationId,
    });
    res.json({ success: true, ...(await getSystemFrozen()) });
  } catch (err) {
    res.status(500).json({ error: "Failed to freeze system" });
  }
});

router.post("/unfreeze", async (_req, res) => {
  try {
    await unfreezeSystem();
    await recordAuditEvent({
      category: "risk",
      action: "system_unfrozen",
      severity: "info",
      description: "System unfrozen",
      correlationId: (_req as any).correlationId,
    });
    res.json({ success: true, ...(await getSystemFrozen()) });
  } catch (err) {
    res.status(500).json({ error: "Failed to unfreeze system" });
  }
});

router.post("/pre-trade-check", async (req, res) => {
  try {
    const portfolio = await getOrCreatePortfolio("paper");
    if (!portfolio) return res.status(503).json({ error: "Database unavailable" });

    const { symbol, asset, side, quantity, price, confidence } = req.body;

    if (!symbol || !asset || !side || !quantity || !price) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await runPreTradeCheck({
      portfolioId: portfolio.id,
      symbol,
      asset,
      side,
      quantity,
      price,
      confidence,
      correlationId: (req as any).correlationId,
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to run pre-trade check" });
  }
});

export default router;
