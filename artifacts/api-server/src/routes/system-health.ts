import { Router, type IRouter } from "express";
import { getSystemHealth } from "../services/system-health.js";

const router: IRouter = Router();

router.get("/system-health", (_req, res) => {
  res.json(getSystemHealth());
});

export default router;
