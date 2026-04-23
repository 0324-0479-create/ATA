import { Router, type IRouter } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  clearSessionCookie,
  readSession,
  setSessionCookie,
  toEmployeeDTO,
} from "../lib/session";
import {
  HttpError,
  validateEmail,
  validateName,
  validateStrongPassword,
} from "../lib/validation";

const router: IRouter = Router();

router.post("/register", async (req, res, next) => {
  try {
    const firstName = validateName(req.body?.firstName, "First name");
    const lastName = validateName(req.body?.lastName, "Last name");
    const email = validateEmail(req.body?.email);
    const password = validateStrongPassword(req.body?.password);

    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    if (existing[0]) {
      throw new HttpError(409, "An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    // First-ever account becomes admin so the system can be bootstrapped
    // by the very first registrant. Subsequent self-registrations default
    // to "employee".
    const userCount = await db.$count(usersTable);
    const role = userCount === 0 ? "admin" : "employee";

    const [created] = await db
      .insert(usersTable)
      .values({ firstName, lastName, email, passwordHash, role })
      .returning();

    setSessionCookie(res, created.id);
    res.json({ user: toEmployeeDTO(created) });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = validateEmail(req.body?.email);
    const password = req.body?.password;
    if (typeof password !== "string" || !password) {
      throw new HttpError(400, "Password is required.");
    }
    const [u] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
    if (!u) throw new HttpError(401, "Invalid email or password.");
    const ok = await bcrypt.compare(password, u.passwordHash);
    if (!ok) throw new HttpError(401, "Invalid email or password.");
    setSessionCookie(res, u.id);
    res.json({ user: toEmployeeDTO(u) });
  } catch (err) {
    next(err);
    console.log(err);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
});

router.post("/logout", (_req, res) => {
  clearSessionCookie(res);
  res.json({ ok: true });
});

router.get("/me", async (req, res) => {
  const u = await readSession(req);
  res.json({ user: u ? { ...u, createdAt: u.createdAt.toISOString() } : null });
});

export default router;
