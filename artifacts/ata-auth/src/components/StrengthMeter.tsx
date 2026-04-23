import { passwordStrength, type Strength } from "@/lib/auth";

const LABELS: Record<Strength, string> = {
  empty: "—",
  weak: "Weak",
  medium: "Medium",
  strong: "Strong",
};

const COLORS: Record<Strength, string> = {
  empty: "bg-white/10",
  weak: "bg-[hsl(0_75%_60%)]",
  medium: "bg-[hsl(38_90%_55%)]",
  strong: "bg-[hsl(150_70%_45%)]",
};

const TEXT: Record<Strength, string> = {
  empty: "text-muted-foreground",
  weak: "text-[hsl(0_85%_72%)]",
  medium: "text-[hsl(38_95%_70%)]",
  strong: "text-[hsl(150_70%_70%)]",
};

export function StrengthMeter({ password }: { password: string }) {
  const { level, score, hints } = passwordStrength(password);
  const segments = 4;
  return (
    <div className="mt-1.5">
      <div className="flex gap-1.5">
        {Array.from({ length: segments }).map((_, i) => {
          const active = i < score;
          return (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                active ? COLORS[level] : "bg-white/8"
              }`}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between mt-2">
        <span className={`text-xs font-medium ${TEXT[level]}`}>
          Strength: {LABELS[level]}
        </span>
        {hints.length > 0 && level !== "empty" && (
          <span className="text-[11px] text-muted-foreground text-right max-w-[60%]">
            {hints[0]}
          </span>
        )}
      </div>
    </div>
  );
}
