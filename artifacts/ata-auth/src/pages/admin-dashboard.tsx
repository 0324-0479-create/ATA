import { useGetAdminStats, useListAllAttendance } from "@workspace/api-client-react";
import {
  AlertTriangle,
  CalendarClock,
  Clock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { StatusBadge, formatTime } from "@/lib/format";
import { useAuth } from "@/lib/auth";

function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const stats = useGetAdminStats();
  const today = useListAllAttendance({ date: todayLocal() });

  const records = today.data?.records ?? [];
  const data = stats.data;

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.firstName} 👋`}
        subtitle="Real-time view of your team's attendance today."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total Employees"
          value={data?.totalEmployees ?? "—"}
          icon={<Users size={20} />}
        />
        <StatCard
          label="Present Today"
          value={data?.presentToday ?? "—"}
          icon={<ShieldCheck size={20} />}
          tone="success"
        />
        <StatCard
          label="Late Today"
          value={data?.lateToday ?? "—"}
          icon={<Clock size={20} />}
          tone="warn"
        />
        <StatCard
          label="Absent Today"
          value={data?.absentToday ?? "—"}
          icon={<AlertTriangle size={20} />}
          tone="danger"
        />
      </div>

      <div className="ata-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <CalendarClock size={18} className="text-[hsl(210_95%_75%)]" />
          <h2 className="font-semibold">Today's Activity</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-white/5">
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium">Time In</th>
                <th className="px-5 py-3 font-medium">Time Out</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-muted-foreground"
                  >
                    No activity recorded yet today.
                  </td>
                </tr>
              ) : (
                records.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3">{r.employeeName}</td>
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
