import { Router, type IRouter } from "express";
import { getProfessorState } from "../services/professor-mode.js";

const router: IRouter = Router();

router.get("/professor", (_req, res) => {
  res.json(getProfessorState());
});

export default router;
