import { Router, type IRouter } from "express";
import { getRefusalSummary } from "../services/refusals.js";

const router: IRouter = Router();

router.get("/refusals", (_req, res) => {
  res.json(getRefusalSummary());
});

export default router;
