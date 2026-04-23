import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, settingsTable } from "@workspace/db";
import { requireAdmin, requireAuth } from "../lib/session";
import { validateTime } from "../lib/validation";
import { getOrInitSettings } from "../lib/attendance-helpers";

const router: IRouter = Router();

// All authenticated users can read settings (employees need to see their cutoff).
router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const s = await getOrInitSettings();
    res.json({ settings: s });
  } catch (err) {
    next(err);
  }
});

router.patch("/", requireAdmin, async (req, res, next) => {
  try {
    const cutoffStart = validateTime(req.body?.cutoffStart, "Cutoff start");
    const cutoffEnd = validateTime(req.body?.cutoffEnd, "Cutoff end");
    // Ensure the row exists, then update.
    const existing = await db.select().from(settingsTable).limit(1);
    let updated;
    if (!existing[0]) {
      [updated] = await db
        .insert(settingsTable)
        .values({ cutoffStart, cutoffEnd })
        .returning();
    } else {
      [updated] = await db
        .update(settingsTable)
        .set({ cutoffStart, cutoffEnd })
        .where(eq(settingsTable.id, existing[0].id))
        .returning();
    }
    res.json({
      settings: { cutoffStart: updated.cutoffStart, cutoffEnd: updated.cutoffEnd },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
