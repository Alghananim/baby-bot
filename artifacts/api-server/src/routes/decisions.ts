import { Router, type IRouter } from "express";
import { getDecisionState, getLastDecision } from "../services/decisions.js";

const router: IRouter = Router();

router.get("/decisions", (_req, res) => {
  res.json(getDecisionState());
});

router.get("/decisions/last", (_req, res) => {
  const decision = getLastDecision();
  res.json({ decision });
});

export default router;
