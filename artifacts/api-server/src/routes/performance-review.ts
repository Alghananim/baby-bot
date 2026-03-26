import { Router, type IRouter } from "express";
import { getPerformanceReview } from "../services/performance-review.js";

const router: IRouter = Router();

router.get("/performance/review", (_req, res) => {
  res.json(getPerformanceReview());
});

export default router;
