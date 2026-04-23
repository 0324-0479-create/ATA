import { Router, type IRouter } from "express";
import { and, eq } from "drizzle-orm";
import { db, attendanceTable, usersTable } from "@workspace/db";
import { requireAdmin, requireAuth } from "../lib/session";
import {
  computeStatus,
  getOrInitSettings,
  todayLocalDate,
} from "../lib/attendance-helpers";

const router: IRouter = Router();

router.get("/admin", requireAdmin, async (_req, res, next) => {
  try {
    const settings = await getOrInitSettings();
    const today = todayLocalDate();
    const employees = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.role, "employee"));

    const todayRows = await db
      .select()
      .from(attendanceTable)
      .where(eq(attendanceTable.date, today));

    const byUser = new Map<number, (typeof todayRows)[number]>();
    for (const r of todayRows) byUser.set(r.userId, r);

    let presentToday = 0;
    let lateToday = 0;
    let absentToday = 0;
    for (const emp of employees) {
      const row = byUser.get(emp.id);
      const status = computeStatus(
        today,
        row?.timeIn ?? null,
        settings.cutoffStart,
        settings.cutoffEnd,
      );
      if (status === "present") presentToday++;
      else if (status === "late") lateToday++;
      else if (status === "absent") absentToday++;
    }

    res.json({
      totalEmployees: employees.length,
      presentToday,
      lateToday,
      absentToday,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/employee", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const settings = await getOrInitSettings();
    const today = todayLocalDate();

    const rows = await db
      .select()
      .from(attendanceTable)
      .where(eq(attendanceTable.userId, userId));

    let presentCount = 0;
    let lateCount = 0;
    for (const r of rows) {
      const s = computeStatus(
        r.date,
        r.timeIn,
        settings.cutoffStart,
        settings.cutoffEnd,
      );
      if (s === "present") presentCount++;
      else if (s === "late") lateCount++;
    }

    const todayRow = rows.find((r) => r.date === today) ?? null;
    const todayStatus = computeStatus(
      today,
      todayRow?.timeIn ?? null,
      settings.cutoffStart,
      settings.cutoffEnd,
    );

    res.json({
      todayStatus,
      totalAttendance: rows.length,
      presentCount,
      lateCount,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
