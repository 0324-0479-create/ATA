import type { ReactNode } from "react";

export function StatCard({
  label,
  value,
  icon,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  tone?: "default" | "success" | "warn" | "danger";
}) {
  const toneClasses: Record<string, string> = {
    default:
      "from-[hsl(210_90%_62%_/_0.18)] to-[hsl(210_90%_62%_/_0.04)] text-[hsl(210_95%_80%)]",
    success:
      "from-[hsl(150_70%_45%_/_0.20)] to-[hsl(150_70%_45%_/_0.04)] text-[hsl(150_85%_75%)]",
    warn:
      "from-[hsl(40_90%_55%_/_0.22)] to-[hsl(40_90%_55%_/_0.04)] text-[hsl(40_90%_75%)]",
    danger:
      "from-[hsl(0_75%_60%_/_0.22)] to-[hsl(0_75%_60%_/_0.04)] text-[hsl(0_85%_78%)]",
  };
  return (
    <div className="ata-card rounded-2xl p-5 relative overflow-hidden">
      <div className="ata-geo-deco" />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-widest text-[hsl(210_50%_70%)]">
            {label}
          </p>
          <p className="text-3xl font-semibold mt-2 leading-none">{value}</p>
        </div>
        {icon && (
          <div
            className={`w-11 h-11 grid place-items-center rounded-xl bg-gradient-to-br ${toneClasses[tone]} border border-white/5`}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
