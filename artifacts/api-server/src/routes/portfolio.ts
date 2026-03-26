import { Router } from "express";
import { getOrCreatePortfolio, getPortfolioSummary, getEquityCurve, takeDailySnapshot } from "../services/portfolio-engine";

const router = Router();

router.get("/summary", async (req, res) => {
  try {
    const portfolio = await getOrCreatePortfolio("paper");
    if (!portfolio) return res.status(503).json({ error: "Database unavailable" });

    const summary = await getPortfolioSummary(portfolio.id);
    if (!summary) return res.status(404).json({ error: "Portfolio not found" });

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: "Failed to get portfolio summary" });
  }
});

router.get("/equity-curve", async (req, res) => {
  try {
    const portfolio = await getOrCreatePortfolio("paper");
    if (!portfolio) return res.status(503).json({ error: "Database unavailable" });

    const curve = await getEquityCurve(portfolio.id);
    res.json({ portfolioId: portfolio.id, points: curve });
  } catch (err) {
    res.status(500).json({ error: "Failed to get equity curve" });
  }
});

router.post("/snapshot", async (req, res) => {
  try {
    const portfolio = await getOrCreatePortfolio("paper");
    if (!portfolio) return res.status(503).json({ error: "Database unavailable" });

    const snapshot = await takeDailySnapshot(portfolio.id);
    if (!snapshot) return res.status(500).json({ error: "Failed to take snapshot" });

    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: "Failed to take daily snapshot" });
  }
});

export default router;
