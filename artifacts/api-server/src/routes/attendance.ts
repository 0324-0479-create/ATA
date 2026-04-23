import { Router, type IRouter } from "express";
import { and, desc, eq } from "drizzle-orm";
import { db, attendanceTable, usersTable } from "@workspace/db";
import { requireAdmin, requireAuth } from "../lib/session";
import { HttpError } from "../lib/validation";
import {
  computeStatus,
  getOrInitSettings,
  todayLocalDate,
} from "../lib/attendance-helpers";

const router: IRouter = Router();

function dto(
  rec: {
    id: number;
    userId: number;
    date: string;
    timeIn: Date | null;
    timeOut: Date | null;
  },
  employeeName: string | undefined,
  status: "present" | "late" | "absent" | "pending",
) {
  return {
    id: rec.id,
    userId: rec.userId,
    employeeName,
    date: rec.date,
    timeIn: rec.timeIn ? rec.timeIn.toISOString() : null,
    timeOut: rec.timeOut ? rec.timeOut.toISOString() : null,
    status,
  };
}

router.post("/time-in", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const date = todayLocalDate();
    const settings = await getOrInitSettings();

    const [existing] = await db
      .select()
      .from(attendanceTable)
      .where(
        and(eq(attendanceTable.userId, userId), eq(attendanceTable.date, date)),
      )
      .limit(1);

    if (existing?.timeIn) {
      throw new HttpError(409, "You have already timed in today.");
    }

    let row;
    if (existing) {
      [row] = await db
        .update(attendanceTable)
        .set({ timeIn: new Date() })
        .where(eq(attendanceTable.id, existing.id))
        .returning();
    } else {
      [row] = await db
        .insert(attendanceTable)
        .values({ userId, date, timeIn: new Date() })
        .returning();
    }
    const status = computeStatus(
      row.date,
      row.timeIn,
      settings.cutoffStart,
      settings.cutoffEnd,
    );
    res.json({ record: dto(row, undefined, status) });
  } catch (err) {
    next(err);
  }
});

router.post("/time-out", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const date = todayLocalDate();
    const settings = await getOrInitSettings();

    const [existing] = await db
      .select()
      .from(attendanceTable)
      .where(
        and(eq(attendanceTable.userId, userId), eq(attendanceTable.date, date)),
      )
      .limit(1);

    if (!existing || !existing.timeIn) {
      throw new HttpError(400, "You must Time In before timing out.");
    }
    if (existing.timeOut) {
      throw new HttpError(409, "You have already timed out today.");
    }
    const [row] = await db
      .update(attendanceTable)
      .set({ timeOut: new Date() })
      .where(eq(attendanceTable.id, existing.id))
      .returning();
    const status = computeStatus(
      row.date,
      row.timeIn,
      settings.cutoffStart,
      settings.cutoffEnd,
    );
    res.json({ record: dto(row, undefined, status) });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const today = todayLocalDate();
    const settings = await getOrInitSettings();

    const rows = await db
      .select()
      .from(attendanceTable)
      .where(eq(attendanceTable.userId, userId))
      .orderBy(desc(attendanceTable.date));

    const records = rows.map((r) =>
      dto(
        r,
        undefined,
        computeStatus(r.date, r.timeIn, settings.cutoffStart, settings.cutoffEnd),
      ),
    );
    const todayRow = rows.find((r) => r.date === today) ?? null;
    const todayDto = todayRow
      ? dto(
          todayRow,
          undefined,
          computeStatus(
            todayRow.date,
            todayRow.timeIn,
            settings.cutoffStart,
            settings.cutoffEnd,
          ),
        )
      : null;
    res.json({ records, today: todayDto });
  } catch (err) {
    next(err);
  }
});

router.get("/", requireAdmin, async (req, res, next) => {
  try {
    const settings = await getOrInitSettings();
    const dateFilter = (req.query.date as string | undefined) || undefined;
    const empIdFilter = req.query.employeeId
      ? Number(req.query.employeeId)
      : undefined;

    const filters = [];
    if (dateFilter) filters.push(eq(attendanceTable.date, dateFilter));
    if (empIdFilter && Number.isFinite(empIdFilter))
      filters.push(eq(attendanceTable.userId, empIdFilter));

    const rows = await db
      .select({
        id: attendanceTable.id,
        userId: attendanceTable.userId,
        date: attendanceTable.date,
        timeIn: attendanceTable.timeIn,
        timeOut: attendanceTable.timeOut,
        firstName: usersTable.firstName,
        lastName: usersTable.lastName,
      })
      .from(attendanceTable)
      .innerJoin(usersTable, eq(usersTable.id, attendanceTable.userId))
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(attendanceTable.date), desc(attendanceTable.id));

    const records = rows.map((r) =>
      dto(
        r,
        `${r.firstName} ${r.lastName}`,
        computeStatus(r.date, r.timeIn, settings.cutoffStart, settings.cutoffEnd),
      ),
    );
    res.json({ records });
  } catch (err) {
    next(err);
  }
});

export default router;
