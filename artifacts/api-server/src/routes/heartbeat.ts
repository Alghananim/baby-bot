import { Router, type IRouter } from "express";
import { getHeartbeat } from "../services/heartbeat.js";

const router: IRouter = Router();

router.get("/heartbeat", (_req, res) => {
  res.json(getHeartbeat());
});

export default router;
