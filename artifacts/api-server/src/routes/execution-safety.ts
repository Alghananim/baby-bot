import { Router, type IRouter } from "express";
import { getExecutionSafety } from "../services/execution-safety.js";

const router: IRouter = Router();

router.get("/execution/safety", (_req, res) => {
  res.json(getExecutionSafety());
});

export default router;
