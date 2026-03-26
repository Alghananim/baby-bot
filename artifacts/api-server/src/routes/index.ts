import { Router, type IRouter } from "express";
import healthRouter from "./health";
import botRouter from "./bot";
import mindsRouter from "./minds";
import tradesRouter from "./trades";
import sourcesRouter from "./sources";
import marketRouter from "./market";
import alertsRouter from "./alerts";
import performanceRouter from "./performance";
import transparencyRouter from "./transparency";
import controlsRouter from "./controls";
import heartbeatRouter from "./heartbeat";
import decisionsRouter from "./decisions";
import refusalsRouter from "./refusals";
import systemHealthRouter from "./system-health";

const router: IRouter = Router();

router.use(healthRouter);
router.use(botRouter);
router.use(mindsRouter);
router.use(tradesRouter);
router.use(sourcesRouter);
router.use(marketRouter);
router.use(alertsRouter);
router.use(performanceRouter);
router.use(transparencyRouter);
router.use(controlsRouter);
router.use(heartbeatRouter);
router.use(decisionsRouter);
router.use(refusalsRouter);
router.use(systemHealthRouter);

export default router;
