import { Router, type IRouter } from "express";
import { getMindCoordination, getMindById } from "../services/mind-engine.js";

const router: IRouter = Router();

router.get("/minds/coordination", (_req, res) => {
  res.json(getMindCoordination());
});

router.get("/minds/engine/:mindId", (req, res) => {
  const mind = getMindById(req.params.mindId);
  if (!mind) {
    res.status(404).json({ error: "Mind not found" });
    return;
  }
  res.json(mind);
});

export default router;
