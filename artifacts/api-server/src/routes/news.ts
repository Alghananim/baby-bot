import { Router, type IRouter } from "express";
import { getNewsFeed } from "../services/news-intelligence.js";

const router: IRouter = Router();

router.get("/news", (_req, res) => {
  res.json(getNewsFeed());
});

export default router;
