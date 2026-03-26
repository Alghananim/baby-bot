import { Router, type IRouter } from "express";
import { getSourceHealthReport } from "../services/source-intelligence.js";

const router: IRouter = Router();

router.get("/sources/health", (_req, res) => {
  res.json(getSourceHealthReport());
});

router.get("/sources/conflicts", (_req, res) => {
  const report = getSourceHealthReport();
  res.json({ conflicts: report.activeConflicts, total: report.conflictCount });
});

export default router;
