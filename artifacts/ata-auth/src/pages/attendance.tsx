import { useState } from "react";
import { CalendarClock } from "lucide-react";
import { useListAllAttendance } from "@workspace/api-client-react";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge, formatDate, formatTime } from "@/lib/format";

function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function AttendancePage() {
  const [date, setDate] = useState(todayLocal());
  const { data, isLoading } = useListAllAttendance(date ? { date } : undefined);
  const records = data?.records ?? [];

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Filter team attendance records by day."
        actions={
          <div className="flex items-center gap-2">
            <label className="text-xs uppercase tracking-wider text-muted-foreground">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="ata-input py-2 text-sm w-auto"
            />
            <button
              onClick={() => setDate("")}
              className="text-xs px-3 py-2 rounded-md border border-white/10 hover:bg-white/5 text-muted-foreground"
            >
              Clear
            </button>
          </div>
        }
      />

      <div className="ata-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <CalendarClock size={18} className="text-[hsl(210_95%_75%)]" />
          <h2 className="font-semibold">
            {date ? `Records for ${formatDate(date)}` : "All Records"}
          </h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {records.length} record{records.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr className="border-b border-white/5">
                <th className="px-5 py-3 font-medium">Employee</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Time In</th>
                <th className="px-5 py-3 font-medium">Time Out</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && records.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-muted-foreground">
                    No records found.
                  </td>
                </tr>
              )}
              {records.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-white/5 last:border-0 hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-3">{r.employeeName}</td>
                  <td className="px-5 py-3 text-muted-foreground">
                    {formatDate(r.date)}
                  </td>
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
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
