import { CalendarClock } from "lucide-react";
import { useListMyAttendance } from "@workspace/api-client-react";
import { PageHeader } from "@/components/PageHeader";
import { StatusBadge, formatDate, formatTime } from "@/lib/format";

export default function MyAttendance() {
  const { data, isLoading } = useListMyAttendance();
  const records = data?.records ?? [];

  return (
    <div>
      <PageHeader
        title="My Attendance"
        subtitle="A complete history of your time-in and time-out activity."
      />
      <div className="ata-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-white/5 flex items-center gap-2">
          <CalendarClock size={18} className="text-[hsl(210_95%_75%)]" />
          <h2 className="font-semibold">History</h2>
          <span className="ml-auto text-xs text-muted-foreground">
            {records.length} record{records.length === 1 ? "" : "s"}
          </span>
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
              {isLoading && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && records.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-muted-foreground">
                    No attendance recorded yet.
                  </td>
                </tr>
              )}
              {records.map((r) => (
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
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
