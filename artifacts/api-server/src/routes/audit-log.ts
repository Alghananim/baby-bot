import { Router, type IRouter } from "express";
import { getAuditDashboard } from "../services/audit-log.js";

const router: IRouter = Router();

router.get("/audit", (_req, res) => {
  res.json(getAuditDashboard());
});

export default router;
