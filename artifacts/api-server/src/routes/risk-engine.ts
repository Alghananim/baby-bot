import { Router, type IRouter } from "express";
import { getRiskReport } from "../services/risk-engine.js";

const router: IRouter = Router();

router.get("/risk", (_req, res) => {
  res.json(getRiskReport());
});

export default router;
