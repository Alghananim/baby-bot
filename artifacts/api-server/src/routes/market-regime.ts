import { Router, type IRouter } from "express";
import { getMarketRegime } from "../services/market-regime.js";

const router: IRouter = Router();

router.get("/market/regime", (_req, res) => {
  res.json(getMarketRegime());
});

export default router;
