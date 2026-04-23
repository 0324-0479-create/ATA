/**
 * Server-side input validation. Mirrors the rules enforced in the UI so
 * malicious clients can't bypass them.
 */
const NAME_RE = /^[A-Za-zÀ-ÿ' -]+$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(v: unknown, label: string): string {
  if (typeof v !== "string" || !v.trim())
    throw new HttpError(400, `${label} is required.`);
  if (!NAME_RE.test(v.trim()))
    throw new HttpError(400, `${label} may only contain letters.`);
  return v.trim();
}

export function validateEmail(v: unknown): string {
  if (typeof v !== "string" || !v.trim())
    throw new HttpError(400, "Email is required.");
  if (!EMAIL_RE.test(v.trim()))
    throw new HttpError(400, "Enter a valid email address.");
  return v.trim().toLowerCase();
}

export function validateStrongPassword(v: unknown): string {
  if (typeof v !== "string" || v.length === 0)
    throw new HttpError(400, "Password is required.");
  if (v.length < 8)
    throw new HttpError(400, "Password must be at least 8 characters.");
  if (!/[A-Za-z]/.test(v))
    throw new HttpError(400, "Password must contain at least one letter.");
  if (!/\d/.test(v))
    throw new HttpError(400, "Password must contain at least one number.");
  if (!/[^A-Za-z0-9]/.test(v))
    throw new HttpError(400, "Password must contain at least one symbol.");
  return v;
}

export function validateTime(v: unknown, label: string): string {
  if (typeof v !== "string" || !/^\d{2}:\d{2}$/.test(v))
    throw new HttpError(400, `${label} must be in HH:MM format.`);
  const [hh, mm] = v.split(":").map(Number);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59)
    throw new HttpError(400, `${label} is not a valid time.`);
  return v;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}
