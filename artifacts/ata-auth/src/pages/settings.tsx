import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Cog, Loader2, Save } from "lucide-react";
import {
  getGetSettingsQueryKey,
  useGetSettings,
  useUpdateSettings,
} from "@workspace/api-client-react";
import { PageHeader } from "@/components/PageHeader";

export default function SettingsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useGetSettings();
  const [cutoffStart, setCutoffStart] = useState("09:00");
  const [cutoffEnd, setCutoffEnd] = useState("17:00");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data?.settings) {
      setCutoffStart(data.settings.cutoffStart);
      setCutoffEnd(data.settings.cutoffEnd);
    }
  }, [data]);

  const update = useUpdateSettings({
    mutation: {
      onSuccess: () => {
        setError(null);
        setSaved(true);
        qc.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        setTimeout(() => setSaved(false), 2500);
      },
      onError: (err: unknown) => {
        const msg =
          err && typeof err === "object" && "data" in err
            ? (err as { data?: { message?: string } }).data?.message
            : null;
        setError(msg ?? "Could not save settings.");
      },
    },
  });

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cutoffStart >= cutoffEnd) {
      setError("Start time must be before end time.");
      return;
    }
    setError(null);
    update.mutate({ data: { cutoffStart, cutoffEnd } });
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        subtitle="Configure the work-day window used to mark employees as on-time or late."
      />

      <div className="ata-card rounded-2xl p-6 max-w-2xl relative overflow-hidden">
        <div className="ata-geo-deco" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-5">
            <Cog size={18} className="text-[hsl(210_95%_75%)]" />
            <h2 className="font-semibold">Work Day Cutoffs</h2>
          </div>

          {isLoading ? (
            <div className="text-muted-foreground text-sm">Loading…</div>
          ) : (
            <form onSubmit={onSubmit} className="grid gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider text-[hsl(210_45%_78%)]">
                    Start of Work Day
                  </label>
                  <input
                    type="time"
                    value={cutoffStart}
                    onChange={(e) => setCutoffStart(e.target.value)}
                    className="ata-input"
                  />
                  <p className="text-xs text-muted-foreground">
                    Anyone who times in after this is marked <strong>Late</strong>.
                  </p>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-medium uppercase tracking-wider text-[hsl(210_45%_78%)]">
                    End of Work Day
                  </label>
                  <input
                    type="time"
                    value={cutoffEnd}
                    onChange={(e) => setCutoffEnd(e.target.value)}
                    className="ata-input"
                  />
                  <p className="text-xs text-muted-foreground">
                    No time-in by this point is marked <strong>Absent</strong>.
                  </p>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-[hsl(0_75%_60%_/_0.4)] bg-[hsl(0_75%_30%_/_0.2)] text-[hsl(0_90%_85%)] text-sm px-4 py-2.5">
                  {error}
                </div>
              )}
              {saved && (
                <div className="rounded-lg border border-[hsl(150_70%_45%_/_0.4)] bg-[hsl(150_70%_30%_/_0.2)] text-[hsl(150_85%_85%)] text-sm px-4 py-2.5">
                  Settings saved.
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={update.isPending}
                  className="ata-btn-primary"
                >
                  {update.isPending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Save size={16} />
                  )}
                  Save Settings
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
