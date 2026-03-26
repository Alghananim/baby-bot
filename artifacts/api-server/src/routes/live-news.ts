import { Router, type IRouter } from "express";
import { getLiveNews } from "../services/live-news.js";

const router: IRouter = Router();

router.get("/news/live", async (_req, res) => {
  const feed = await getLiveNews();
  res.json(feed);
});

export default router;
