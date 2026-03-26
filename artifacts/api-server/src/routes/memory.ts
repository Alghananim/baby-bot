import { Router, type IRouter } from "express";
import { getMemoryReport } from "../services/memory-system.js";

const router: IRouter = Router();

router.get("/memory", (_req, res) => {
  res.json(getMemoryReport());
});

export default router;
