import { Router, type IRouter } from "express";
import { getDatabentoReport } from "../services/databento.js";
import { getGoldQuote, getOilQuote } from "../services/finnhub.js";

const router: IRouter = Router();

router.get("/databento", async (_req, res) => {
  const [goldLive, oilLive] = await Promise.all([getGoldQuote(), getOilQuote()]);
  const report = await getDatabentoReport(
    goldLive?.currentPrice ?? null,
    oilLive?.currentPrice ?? null,
  );
  res.json(report);
});

export default router;
