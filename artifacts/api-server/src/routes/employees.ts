import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { and, asc, eq, ilike, or } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { requireAdmin, toEmployeeDTO } from "../lib/session";
import {
  HttpError,
  validateEmail,
  validateName,
  validateStrongPassword,
} from "../lib/validation";

const router: IRouter = Router();

router.use(requireAdmin);

router.get("/", async (req, res, next) => {
  try {
    const search = (req.query.search as string | undefined)?.trim();
    const role = req.query.role as "admin" | "employee" | undefined;

    const filters = [];
    if (role === "admin" || role === "employee") {
      filters.push(eq(usersTable.role, role));
    }
    if (search) {
      const like = `%${search}%`;
      filters.push(
        or(
          ilike(usersTable.firstName, like),
          ilike(usersTable.lastName, like),
          ilike(usersTable.email, like),
        )!,
      );
    }
    const rows = await db
      .select()
      .from(usersTable)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(asc(usersTable.createdAt));
    res.json({ employees: rows.map(toEmployeeDTO) });
  } catch (err) {
    next(err);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const firstName = validateName(req.body?.firstName, "First name");
    const lastName = validateName(req.body?.lastName, "Last name");
    const email = validateEmail(req.body?.email);
    const password = validateStrongPassword(req.body?.password);
    const role = req.body?.role === "admin" ? "admin" : "employee";

    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    if (existing[0]) throw new HttpError(409, "Email already in use.");

    const passwordHash = await bcrypt.hash(password, 10);
    const [created] = await db
      .insert(usersTable)
      .values({ firstName, lastName, email, passwordHash, role })
      .returning();
    res.json({ employee: toEmployeeDTO(created) });
  } catch (err) {
    next(err);
  }
});

router.patch("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) throw new HttpError(400, "Invalid id.");

    const [existing] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, id))
      .limit(1);
    if (!existing) throw new HttpError(404, "Employee not found.");

    const patch: Partial<typeof usersTable.$inferInsert> = {};

    if (req.body?.firstName !== undefined)
      patch.firstName = validateName(req.body.firstName, "First name");
    if (req.body?.lastName !== undefined)
      patch.lastName = validateName(req.body.lastName, "Last name");
    if (req.body?.email !== undefined) {
      const newEmail = validateEmail(req.body.email);
      if (newEmail !== existing.email) {
        const dup = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.email, newEmail))
          .limit(1);
        if (dup[0]) throw new HttpError(409, "Email already in use.");
        patch.email = newEmail;
      }
    }
    if (req.body?.password !== undefined && req.body.password !== "") {
      const pw = validateStrongPassword(req.body.password);
      patch.passwordHash = await bcrypt.hash(pw, 10);
    }
    if (req.body?.role === "admin" || req.body?.role === "employee") {
      patch.role = req.body.role;
    }

    if (Object.keys(patch).length === 0) {
      res.json({ employee: toEmployeeDTO(existing) });
      return;
    }

    const [updated] = await db
      .update(usersTable)
      .set(patch)
      .where(eq(usersTable.id, id))
      .returning();
    res.json({ employee: toEmployeeDTO(updated) });
  } catch (err) {
    next(err);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) throw new HttpError(400, "Invalid id.");
    if (req.user!.id === id) {
      throw new HttpError(400, "You cannot delete your own account.");
    }
    await db.delete(usersTable).where(eq(usersTable.id, id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
