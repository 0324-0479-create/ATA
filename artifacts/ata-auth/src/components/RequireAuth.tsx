import { useEffect, type ReactNode } from "react";
import { Redirect } from "wouter";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { AppShell } from "./AppShell";

/**
 * Route guard. While the session check is in flight, render a centered
 * spinner. Unauthenticated users are bounced to /login. When `adminOnly`
 * is set, employees are redirected back to their own dashboard.
 */
export function RequireAuth({
  children,
  adminOnly,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { user, loading } = useAuth();

  useEffect(() => {
    document.title = adminOnly ? "ATA Admin" : "ATA Workspace";
  }, [adminOnly]);

  if (loading) {
    return (
      <div className="min-h-screen ata-grid-bg grid place-items-center text-muted-foreground">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (!user) return <Redirect to="/login" />;
  if (adminOnly && user.role !== "admin") return <Redirect to="/dashboard" />;
  return <AppShell>{children}</AppShell>;
}
