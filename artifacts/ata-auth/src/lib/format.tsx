export function formatTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "—";
  }
}

export function formatDate(d: string | Date | null | undefined): string {
  if (!d) return "—";
  try {
    const date = typeof d === "string" ? new Date(d + "T00:00:00") : d;
    return date.toLocaleDateString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return String(d);
  }
}

export function statusClasses(status: string): string {
  switch (status) {
    case "present":
      return "bg-[hsl(150_70%_45%_/_0.18)] text-[hsl(150_85%_78%)] border-[hsl(150_70%_45%_/_0.4)]";
    case "late":
      return "bg-[hsl(40_90%_55%_/_0.20)] text-[hsl(40_95%_78%)] border-[hsl(40_90%_55%_/_0.45)]";
    case "absent":
      return "bg-[hsl(0_75%_60%_/_0.18)] text-[hsl(0_90%_82%)] border-[hsl(0_75%_60%_/_0.4)]";
    case "pending":
    default:
      return "bg-white/5 text-muted-foreground border-white/10";
  }
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium uppercase tracking-wider border ${statusClasses(status)}`}
    >
      {status}
    </span>
  );
}
