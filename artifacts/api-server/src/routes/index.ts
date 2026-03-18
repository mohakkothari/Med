import { Router, type IRouter } from "express";
import healthRouter from "./health";
import medicationsRouter from "./medications";
import remindersRouter from "./reminders";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(medicationsRouter);
router.use(remindersRouter);
router.use(aiRouter);

export default router;
