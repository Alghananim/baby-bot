import { Router, type IRouter } from "express";
import { getPaperDashboard } from "../services/paper-trading.js";

const router: IRouter = Router();

router.get("/paper-trading", (_req, res) => {
  res.json(getPaperDashboard());
});

export default router;
