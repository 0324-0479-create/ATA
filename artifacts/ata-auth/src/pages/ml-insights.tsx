import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Brain,
  Loader2,
  TrendingDown,
  TrendingUp,
  Minus,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";

type AnomalyRow = {
  userId: number;
  name: string;
  email: string;
  date: string;
  timeIn: string;
  minuteOfDay: number;
  userAvgMinute: number;
  deltaMinutes: number;
  wasLate: boolean;
  anomalyScore: number;
};

type AnomalyResponse = {
  model: string;
  examinedRecords: number;
  flaggedCount: number;
  cutoffStart: string;
  anomalies: AnomalyRow[];
};

type ForecastResponse = {
  model: string;
  history: { weekStart: string; present: number }[];
  forecast: { weekStart: string; predictedPresent: number }[];
  trend: "rising" | "falling" | "flat";
  slopePerWeek: number;
  rSquared: number;
};

function fmtClock(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = ((h + 11) % 12) + 1;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

function fmtTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function fmtDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function MLInsights() {
  const [anom, setAnom] = useState<AnomalyResponse | null>(null);
  const [fc, setFc] = useState<ForecastResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [a, f] = await Promise.all([
        fetch("/api/ml/anomalies", { credentials: "include" }),
        fetch("/api/ml/forecast", { credentials: "include" }),
      ]);
      if (!a.ok || !f.ok) {
        throw new Error(
          `ML service responded with ${a.status}/${f.status}. Make sure the Python service is running.`,
        );
      }
      setAnom(await a.json());
      setFc(await f.json());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const TrendIcon =
    fc?.trend === "rising"
      ? TrendingUp
      : fc?.trend === "falling"
      ? TrendingDown
      : Minus;

  const trendColor =
    fc?.trend === "rising"
      ? "text-emerald-300"
      : fc?.trend === "falling"
      ? "text-rose-300"
      : "text-muted-foreground";

  const allWeeks = [
    ...(fc?.history ?? []).map((h) => ({
      weekStart: h.weekStart,
      value: h.present,
      kind: "history" as const,
    })),
    ...(fc?.forecast ?? []).map((h) => ({
      weekStart: h.weekStart,
      value: h.predictedPresent,
      kind: "forecast" as const,
    })),
  ];
  const maxVal = Math.max(1, ...allWeeks.map((w) => w.value));

  return (
    <div>
      <PageHeader
        title="ML Insights"
        subtitle="Anomaly detection on time-ins and forecasted weekly attendance, powered by a Python + Flask microservice."
      />

      {error && (
        <div className="ata-card p-4 mb-4 border border-rose-500/30 bg-rose-500/10 text-rose-200 text-sm">
          {error}{" "}
          <button
            onClick={load}
            className="underline ml-2 hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      {loading && (
        <div className="ata-card p-10 grid place-items-center text-muted-foreground">
          <Loader2 className="animate-spin mb-2" />
          <p className="text-sm">Crunching numbers in the ML service…</p>
        </div>
      )}

      {!loading && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <StatCard
              icon={<Brain size={18} />}
              label={`Records Examined · ${anom?.model ?? "—"}`}
              value={anom?.examinedRecords ?? 0}
            />
            <StatCard
              icon={<AlertTriangle size={18} />}
              label={`Anomalies (cutoff ${anom?.cutoffStart ?? "—"})`}
              value={anom?.flaggedCount ?? 0}
              tone="warn"
            />
            <StatCard
              icon={<Activity size={18} />}
              label={`Weekly Trend · slope ${fc?.slopePerWeek ?? 0}`}
              value={fc?.trend ? fc.trend.toUpperCase() : "—"}
              tone={
                fc?.trend === "rising"
                  ? "success"
                  : fc?.trend === "falling"
                  ? "danger"
                  : "default"
              }
            />
          </div>

          {/* Forecast chart */}
          <div className="ata-card p-5 mb-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[hsl(210_60%_75%)]">
                  Weekly Attendance
                </p>
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  History &amp; 4-Week Forecast{" "}
                  <TrendIcon size={18} className={trendColor} />
                </h3>
              </div>
              <p className="text-xs text-muted-foreground">
                Linear regression on the last {fc?.history.length ?? 0} weeks
              </p>
            </div>

            {allWeeks.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Not enough data yet — log a few time-ins and the forecast will
                appear here.
              </p>
            ) : (
              <div className="flex items-end gap-2 h-48 overflow-x-auto">
                {allWeeks.map((w, i) => {
                  const h = (w.value / maxVal) * 100;
                  const isFc = w.kind === "forecast";
                  return (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-1 flex-1 min-w-[44px]"
                    >
                      <div className="text-[11px] text-muted-foreground">
                        {w.value}
                      </div>
                      <div className="w-full h-full flex items-end">
                        <div
                          className={`w-full rounded-t-md ${
                            isFc
                              ? "bg-[hsl(210_90%_62%_/_0.35)] border border-[hsl(210_90%_62%_/_0.6)] border-dashed"
                              : "bg-[hsl(210_90%_62%_/_0.7)] border border-[hsl(210_90%_62%_/_0.9)]"
                          }`}
                          style={{ height: `${Math.max(4, h)}%` }}
                          title={`${isFc ? "forecast" : "actual"}: ${w.value}`}
                        />
                      </div>
                      <div className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {fmtDate(w.weekStart)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-sm bg-[hsl(210_90%_62%_/_0.7)] border border-[hsl(210_90%_62%_/_0.9)]" />
                Actual
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-3 h-3 rounded-sm bg-[hsl(210_90%_62%_/_0.35)] border border-[hsl(210_90%_62%_/_0.6)] border-dashed" />
                Predicted
              </span>
            </div>
          </div>

          {/* Anomalies table */}
          <div className="ata-card overflow-hidden">
            <div className="p-5 border-b border-white/5">
              <p className="text-[10px] uppercase tracking-[0.25em] text-[hsl(210_60%_75%)]">
                Anomaly Detection
              </p>
              <h3 className="text-lg font-semibold">
                Unusual Time-In Patterns
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Trained per employee with IsolationForest on minute-of-day
                values. Lower score = more anomalous.
              </p>
            </div>

            {(anom?.anomalies.length ?? 0) === 0 ? (
              <p className="text-sm text-muted-foreground p-8 text-center">
                No anomalies flagged. Either records are too few (need ≥ 5 per
                employee) or all time-ins look normal.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-[11px] uppercase tracking-wider text-muted-foreground bg-white/5">
                    <tr>
                      <th className="px-5 py-3">Employee</th>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Time In</th>
                      <th className="px-5 py-3">Their Avg</th>
                      <th className="px-5 py-3">Δ (min)</th>
                      <th className="px-5 py-3">Score</th>
                      <th className="px-5 py-3">Late?</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anom!.anomalies.map((a, i) => (
                      <tr
                        key={i}
                        className="border-t border-white/5 hover:bg-white/[0.03]"
                      >
                        <td className="px-5 py-3">
                          <div className="font-medium">{a.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {a.email}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {fmtDate(a.date)}
                        </td>
                        <td className="px-5 py-3">{fmtTime(a.timeIn)}</td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {fmtClock(Math.round(a.userAvgMinute))}
                        </td>
                        <td
                          className={
                            a.deltaMinutes >= 0
                              ? "px-5 py-3 text-amber-300"
                              : "px-5 py-3 text-emerald-300"
                          }
                        >
                          {a.deltaMinutes >= 0 ? "+" : ""}
                          {a.deltaMinutes}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs">
                          {a.anomalyScore.toFixed(3)}
                        </td>
                        <td className="px-5 py-3">
                          {a.wasLate ? (
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-rose-500/15 text-rose-200 border border-rose-500/30">
                              Late
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-200 border border-emerald-500/30">
                              On time
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
