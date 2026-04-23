import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  Brain,
  CalendarClock,
  Clock,
  Cog,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { useAuth } from "@/lib/auth";

type NavItem = { href: string; label: string; icon: ReactNode };

/**
 * Outer shell for every authenticated page — branded sidebar + topbar with
 * the current user's identity and a sign-out control. Nav items adapt based
 * on the user's role (admin sees the full set; employees see only their own
 * dashboard, attendance, and a read-only schedule).
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();

  const adminNav: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { href: "/employees", label: "Employees", icon: <Users size={18} /> },
    { href: "/attendance", label: "Attendance", icon: <CalendarClock size={18} /> },
    { href: "/ml-insights", label: "ML Insights", icon: <Brain size={18} /> },
    { href: "/settings", label: "Settings", icon: <Cog size={18} /> },
  ];
  const employeeNav: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: <LayoutDashboard size={18} /> },
    { href: "/my-attendance", label: "My Attendance", icon: <Clock size={18} /> },
  ];
  const nav = user?.role === "admin" ? adminNav : employeeNav;

  return (
    <div className="min-h-screen w-full ata-grid-bg flex">
      {/* Sidebar */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-white/5 bg-[hsl(214_45%_10%_/_0.7)] backdrop-blur-md">
        <div className="px-5 py-5 flex items-center gap-3 border-b border-white/5">
          <img
            src={`${import.meta.env.BASE_URL}ata-logo.png`}
            alt="ATA"
            className="w-10 h-10 rounded-lg ring-1 ring-white/10 object-cover"
          />
          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-[hsl(210_60%_75%)]">
              ATA
            </p>
            <p className="text-sm font-semibold leading-tight">
              Employee Portal
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 flex flex-col gap-1">
          {nav.map((item) => {
            const active =
              location === item.href ||
              (item.href !== "/dashboard" && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  active
                    ? "bg-[hsl(210_90%_62%_/_0.18)] text-white border border-[hsl(210_90%_62%_/_0.35)]"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground border border-transparent"
                }`}
              >
                <span
                  className={
                    active ? "text-[hsl(210_95%_75%)]" : "text-muted-foreground"
                  }
                >
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/5">
          <button
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors"
          >
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-between gap-3 px-4 sm:px-8 py-4 border-b border-white/5 bg-[hsl(214_45%_10%_/_0.5)] backdrop-blur-md">
          <div className="flex items-center gap-3 md:hidden">
            <img
              src={`${import.meta.env.BASE_URL}ata-logo.png`}
              alt="ATA"
              className="w-9 h-9 rounded-lg ring-1 ring-white/10 object-cover"
            />
            <p className="text-sm font-semibold">ATA Portal</p>
          </div>

          <div className="hidden md:block">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[hsl(210_60%_75%)]">
              Workspace
            </p>
            <p className="text-sm font-semibold">
              {user?.role === "admin" ? "Administrator" : "Employee"} Console
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium leading-tight">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-[11px] text-muted-foreground capitalize leading-tight">
                {user?.role}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[hsl(210_90%_62%_/_0.2)] border border-[hsl(210_90%_62%_/_0.4)] grid place-items-center text-sm font-semibold text-[hsl(210_95%_85%)]">
              {(user?.firstName?.[0] ?? "") + (user?.lastName?.[0] ?? "")}
            </div>
          </div>
        </header>

        {/* Mobile bottom nav */}
        <nav className="md:hidden flex items-center gap-1 overflow-x-auto px-3 py-2 border-b border-white/5 bg-[hsl(214_45%_10%_/_0.5)]">
          {nav.map((item) => {
            const active = location === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-md text-xs ${
                  active
                    ? "bg-[hsl(210_90%_62%_/_0.18)] text-white border border-[hsl(210_90%_62%_/_0.35)]"
                    : "text-muted-foreground border border-transparent"
                }`}
              >
                {item.icon} {item.label}
              </Link>
            );
          })}
          <button
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            className="flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-md text-xs text-muted-foreground"
          >
            <LogOut size={16} /> Sign out
          </button>
        </nav>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
