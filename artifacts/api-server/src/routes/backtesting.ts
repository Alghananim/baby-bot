import { Router, type IRouter } from "express";
import { getBacktestDashboard } from "../services/backtesting.js";

const router: IRouter = Router();

router.get("/backtesting", (_req, res) => {
  res.json(getBacktestDashboard());
});

export default router;
