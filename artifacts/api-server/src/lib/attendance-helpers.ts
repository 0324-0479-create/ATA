import { db, settingsTable } from "@workspace/db";

export function todayLocalDate(): string {
  // YYYY-MM-DD in the server's local timezone
  const d = new Date();
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const da = String(d.getDate()).padStart(2, "0");
  return `${yr}-${mo}-${da}`;
}

export async function getOrInitSettings(): Promise<{
  cutoffStart: string;
  cutoffEnd: string;
}> {
  const rows = await db.select().from(settingsTable).limit(1);
  if (rows[0]) {
    return {
      cutoffStart: rows[0].cutoffStart,
      cutoffEnd: rows[0].cutoffEnd,
    };
  }
  const [created] = await db.insert(settingsTable).values({}).returning();
  return { cutoffStart: created.cutoffStart, cutoffEnd: created.cutoffEnd };
}

/**
 * Given a HH:MM cutoff and a Date, return whether the date is "late" relative
 * to that cutoff (same day comparison in local time).
 */
export function isLate(timeIn: Date, cutoffHHMM: string): boolean {
  const [h, m] = cutoffHHMM.split(":").map(Number);
  const cutoff = new Date(timeIn);
  cutoff.setHours(h, m, 0, 0);
  return timeIn.getTime() > cutoff.getTime();
}

/**
 * Compute the visible status for a record given today's settings.
 * `present` — timed in at or before cutoff
 * `late`    — timed in after cutoff
 * `absent`  — no time-in recorded for that day
 * `pending` — for today, when the cutoff hasn't yet passed
 */
export function computeStatus(
  date: string,
  timeIn: Date | null,
  cutoffStart: string,
  cutoffEnd: string,
): "present" | "late" | "absent" | "pending" {
  if (timeIn) {
    return isLate(timeIn, cutoffStart) ? "late" : "present";
  }
  const today = todayLocalDate();
  if (date === today) {
    // No time-in yet today — pending until end of work day, then absent.
    const now = new Date();
    const [eh, em] = cutoffEnd.split(":").map(Number);
    const endOfDay = new Date(now);
    endOfDay.setHours(eh, em, 0, 0);
    if (now.getTime() < endOfDay.getTime()) return "pending";
    return "absent";
  }
  return "absent";
}
