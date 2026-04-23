/**
 * API-backed auth provider for the ATA Employee Management System.
 * The session is held in an httpOnly cookie set by the API server, so
 * we only mirror the resolved user object into React context.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  getMe,
  login as apiLogin,
  logout as apiLogout,
  register as apiRegister,
} from "@workspace/api-client-react";

export type SessionUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: "admin" | "employee";
  createdAt: string;
};

type AuthResult = { ok: true } | { ok: false; error: string };

type AuthContextValue = {
  user: SessionUser | null;
  loading: boolean;
  refresh: () => Promise<void>;
  register: (input: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) => Promise<AuthResult>;
  login: (input: { email: string; password: string }) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function errorMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const r = await getMe();
      setUser(r.user as SessionUser | null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  const register = useCallback<AuthContextValue["register"]>(
    async (input) => {
      try {
        const r = await apiRegister(input);
        setUser(r.user as SessionUser);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: errorMessage(err, "Could not create account.") };
      }
    },
    [],
  );

  const login = useCallback<AuthContextValue["login"]>(async (input) => {
    try {
      const r = await apiLogin(input);
      setUser(r.user as SessionUser);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: errorMessage(err, "Sign in failed.") };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, refresh, register, login, logout }),
    [user, loading, refresh, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

/** Validation helpers shared across login + register forms */
export const validators = {
  required: (v: string) => (v.trim().length > 0 ? null : "This field is required."),
  nameOnlyLetters: (v: string) => {
    if (!v.trim()) return "This field is required.";
    return /^[A-Za-zÀ-ÿ' -]+$/.test(v.trim())
      ? null
      : "Only letters are allowed (no numbers or symbols).";
  },
  email: (v: string) => {
    if (!v.trim()) return "Email is required.";
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
      ? null
      : "Enter a valid email address.";
  },
  password: (v: string) => (v.length >= 1 ? null : "Password is required."),
  confirm: (pw: string, confirm: string) =>
    confirm.length === 0
      ? "Please confirm your password."
      : pw === confirm
        ? null
        : "Passwords do not match.",
};

export type Strength = "empty" | "weak" | "medium" | "strong";

export function passwordStrength(pw: string): {
  level: Strength;
  score: number;
  hints: string[];
} {
  if (!pw) return { level: "empty", score: 0, hints: [] };
  let score = 0;
  const hints: string[] = [];
  if (pw.length >= 8) score++;
  else hints.push("At least 8 characters");
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  else hints.push("Mix of upper & lowercase");
  if (/\d/.test(pw)) score++;
  else hints.push("At least one number");
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  else hints.push("At least one symbol");

  let level: Strength = "weak";
  if (score >= 4) level = "strong";
  else if (score >= 2) level = "medium";
  return { level, score, hints };
}
