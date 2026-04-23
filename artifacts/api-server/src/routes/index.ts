import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import employeesRouter from "./employees";
import attendanceRouter from "./attendance";
import settingsRouter from "./settings";
import statsRouter from "./stats";
import mlRouter from "./ml";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/employees", employeesRouter);
router.use("/attendance", attendanceRouter);
router.use("/settings", settingsRouter);
router.use("/stats", statsRouter);
router.use("/ml", mlRouter);

export default router;
