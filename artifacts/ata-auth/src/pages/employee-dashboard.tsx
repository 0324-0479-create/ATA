import { useState } from "react";
import {
  useGetEmployeeStats,
  useGetSettings,
  useListMyAttendance,
  useTimeIn,
  useTimeOut,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  CalendarClock,
  Clock,
  Loader2,
  LogIn,
  LogOut as LogOutIcon,
  ShieldCheck,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge, formatDate, formatTime } from "@/lib/format";
import { useAuth } from "@/lib/auth";

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const stats = useGetEmployeeStats();
  const myAttendance = useListMyAttendance();
  const settings = useGetSettings();
  const qc = useQueryClient();
  const [actionError, setActionError] = useState<string | null>(null);

  const invalidateAll = () =>
    qc.invalidateQueries({
      predicate: (q) => {
        const k = q.queryKey;
        return Array.isArray(k) && typeof k[0] === "string"
          ? (k[0] as string).startsWith("/api")
          : false;
      },
    });

  const timeIn = useTimeIn({
    mutation: {
      onSuccess: () => {
        setActionError(null);
        invalidateAll();
      },
      onError: (err: unknown) =>
        setActionError(extractMessage(err, "Could not Time In.")),
    },
  });
  const timeOut = useTimeOut({
    mutation: {
      onSuccess: () => {
        setActionError(null);
        invalidateAll();
      },
      onError: (err: unknown) =>
        setActionError(extractMessage(err, "Could not Time Out.")),
    },
  });

  const today = myAttendance.data?.today ?? null;
  const cutoff = settings.data?.settings;

  const canTimeIn = !today?.timeIn;
  const canTimeOut = !!today?.timeIn && !today?.timeOut;

  return (
    <div>
      <PageHeader
        title={`Hello, ${user?.firstName}`}
        subtitle={
          cutoff
            ? `Your work day runs from ${cutoff.cutoffStart} to ${cutoff.cutoffEnd}.`
            : "Track your attendance with one tap."
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <div className="lg:col-span-2 ata-card rounded-2xl p-6 relative overflow-hidden">
          <div className="ata-geo-deco" />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-[hsl(210_50%_70%)]">
                Today
              </p>
              <p className="text-2xl font-semibold mt-1">
                {new Date().toLocaleDateString([], {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <div className="mt-4 flex items-center gap-6">
                <div>
                  <p className="text-xs text-muted-foreground">Time In</p>
                  <p className="text-lg font-medium">
                    {formatTime(today?.timeIn)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Time Out</p>
                  <p className="text-lg font-medium">
                    {formatTime(today?.timeOut)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <StatusBadge status={today?.status ?? "pending"} />
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 min-w-[180px]">
              <button
                onClick={() => timeIn.mutate()}
                disabled={!canTimeIn || timeIn.isPending}
                className="ata-btn-primary justify-center"
                data-testid="button-time-in"
              >
                {timeIn.isPending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <LogIn size={16} />
                )}
                Time In
              </button>
              <button
                onClick={() => timeOut.mutate()}
                disabled={!canTimeOut || timeOut.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold border border-white/15 bg-white/5 hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                data-testid="button-time-out"
              >
                {timeOut.isPending ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <LogOutIcon size={16} />
                )}
                Time Out
              </button>
              {actionError && (
                <p className="text-xs text-[hsl(0_85%_78%)]">{actionError}</p>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <StatCard
            label="Days Present"
            value={stats.data?.presentCount ?? "—"}
            icon={<ShieldCheck size={20} />}
            tone="success"
          />
          <StatCard
            label="Times Late"
            value={stats.data?.lateCount ?? "—"}
            icon={<Clock size={20} />}
            tone="warn"
          />
        </div>
      </div>

      <div className="ata-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <CalendarClock size={18} className="text-[hsl(210_95%_75%)]" />
          <h2 className="font-semibold">Recent Attendance</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-white/5">
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Time In</th>
                <th className="px-5 py-3 font-medium">Time Out</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {(myAttendance.data?.records ?? []).slice(0, 10).map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-3">{formatDate(r.date)}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatTime(r.timeIn)}
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatTime(r.timeOut)}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
              {myAttendance.data?.records.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-muted-foreground"
                  >
                    No attendance history yet — Time In above to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function extractMessage(err: unknown, fallback: string): string {
  if (err && typeof err === "object" && "data" in err) {
    const data = (err as { data?: { message?: string } }).data;
    if (data?.message) return data.message;
  }
  return fallback;
}
