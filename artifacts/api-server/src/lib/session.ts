/**
 * Session helpers — sign/verify a userId cookie using SESSION_SECRET.
 * The cookie is httpOnly + sameSite=lax so it isn't exposed to JS and
 * survives same-origin XHR requests from the SPA.
 */
import type { Request, Response, NextFunction } from "express";
import crypto from "node:crypto";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const COOKIE_NAME = "ata_sid";
const COOKIE_MAX_AGE = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSecret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET is required");
  return s;
}

function sign(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verify(token: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot < 0) return null;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  // constant-time compare
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? payload : null;
}

export function setSessionCookie(res: Response, userId: number): void {
  const token = sign(String(userId));
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false, // proxy terminates TLS in prod; cookie still travels over HTTPS to the browser
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
}

export function clearSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, { path: "/" });
}

export type SessionUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "admin" | "employee";
  createdAt: Date;
};

export async function readSession(req: Request): Promise<SessionUser | null> {
  const raw = (req.cookies?.[COOKIE_NAME] ?? null) as string | null;
  if (!raw) return null;
  const userIdStr = verify(raw);
  if (!userIdStr) return null;
  const userId = Number(userIdStr);
  if (!Number.isFinite(userId)) return null;
  const rows = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);
  const u = rows[0];
  if (!u) return null;
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    role: (u.role === "admin" ? "admin" : "employee") as "admin" | "employee",
    createdAt: u.createdAt,
  };
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const u = await readSession(req);
  if (!u) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  req.user = u;
  next();
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const u = await readSession(req);
  if (!u) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  if (u.role !== "admin") {
    res.status(403).json({ message: "Admin access required" });
    return;
  }
  req.user = u;
  next();
}

export function toEmployeeDTO(u: {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  createdAt: Date;
}) {
  return {
    id: u.id,
    firstName: u.firstName,
    lastName: u.lastName,
    email: u.email,
    role: (u.role === "admin" ? "admin" : "employee") as "admin" | "employee",
    createdAt: u.createdAt.toISOString(),
  };
}
