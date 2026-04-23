import type { ReactNode } from "react";

/**
 * Shared visual shell for login & register so both pages stay consistent.
 * Renders the dotted/grid tech background, brand pillar on the left (desktop),
 * and the centered form card on the right.
 */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen w-full ata-grid-bg flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 lg:gap-12 items-center">
        {/* Brand pillar (desktop) */}
        <aside className="hidden lg:flex flex-col justify-between rounded-3xl ata-card relative overflow-hidden p-10 h-[640px]">
          <div className="ata-geo-deco" />
          <div className="relative z-10 flex flex-col gap-6">
            <div className="flex items-center gap-3">
              <img
                src={`${import.meta.env.BASE_URL}ata-logo.png`}
                alt="ATA"
                className="w-14 h-14 rounded-xl ring-1 ring-white/10 object-cover"
              />
              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-[hsl(210_60%_75%)]">
                  Advanced Technology Agency
                </p>
                <h2 className="text-xl font-semibold">Employee Portal</h2>
              </div>
            </div>

            <div className="mt-8">
              <h1 className="text-4xl font-semibold leading-tight">
                Engineered access for the people who build the future.
              </h1>
              <p className="mt-4 text-muted-foreground max-w-md">
                Secure your workspace with a single ATA identity. Manage teams,
                track projects, and collaborate across the agency from one
                unified dashboard.
              </p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
            <Stat label="Uptime" value="99.99%" />
            <Stat label="Workforce" value="2.4k" />
            <Stat label="Projects" value="180+" />
          </div>
        </aside>

        {/* Form card */}
        <main className="relative">
          <div className="rounded-3xl ata-card p-7 sm:p-10 relative overflow-hidden ata-fade-in">
            <div className="ata-geo-deco" />
            <div className="relative z-10">
              {/* Mobile brand */}
              <div className="lg:hidden flex items-center gap-3 mb-6">
                <img
                  src={`${import.meta.env.BASE_URL}ata-logo.png`}
                  alt="ATA"
                  className="w-11 h-11 rounded-lg ring-1 ring-white/10 object-cover"
                />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[hsl(210_60%_75%)]">
                    Advanced Technology Agency
                  </p>
                  <p className="text-sm font-semibold">Employee Portal</p>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">
                {title}
              </h2>
              <p className="text-muted-foreground mt-1.5 text-sm">{subtitle}</p>

              <div className="mt-7">{children}</div>

              {footer && (
                <div className="mt-7 pt-5 border-t border-white/5 text-sm text-muted-foreground">
                  {footer}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/5 px-4 py-3">
      <p className="text-[10px] uppercase tracking-widest text-[hsl(210_50%_70%)]">
        {label}
      </p>
      <p className="text-base text-foreground font-semibold mt-1">{value}</p>
    </div>
  );
}
