import { formatCurrency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

function TrendIcon({ positive }: { positive: boolean }) {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      {positive ? (
        <>
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="7 7 17 7 17 17" />
        </>
      ) : (
        <>
          <line x1="7" y1="7" x2="17" y2="17" />
          <polyline points="17 7 17 17 7 17" />
        </>
      )}
    </svg>
  );
}

type BalanceCardProps = {
  previousBalance: number;
  currentMonthBalance: number;
  value: number;
};

export function BalanceCard({ previousBalance, currentMonthBalance, value }: BalanceCardProps) {
  const positive = value >= 0;
  const impactPositive = currentMonthBalance >= 0;

  return (
    <section
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-panel sm:p-7",
        positive ? "border border-emerald-500/30" : "border border-rose-500/30",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-16 -top-16 size-56 rounded-full blur-3xl",
          positive ? "bg-emerald-500/20" : "bg-rose-500/20",
        )}
      />

      <div className="relative space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-slate-300">
            Saldo disponível
          </p>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
              positive
                ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-400"
                : "border-rose-400/35 bg-rose-500/15 text-rose-400",
            )}
          >
            <span
              className={cn("size-1.5 rounded-full", positive ? "bg-emerald-400" : "bg-rose-400")}
            />
            {positive ? "No positivo" : "No negativo"}
          </span>
        </div>

        <p
          className={cn(
            "text-4xl font-semibold tracking-tight tabular-nums sm:text-5xl",
            positive ? "text-emerald-400" : "text-rose-400",
          )}
        >
          {formatCurrency(value)}
        </p>

        <p className="max-w-md text-sm text-slate-300">
          {positive
            ? "Depois dos gastos e do dinheiro guardado, você ainda está no positivo."
            : "Depois dos gastos e do dinheiro guardado, seu mês está negativo até agora."}
        </p>
      </div>

      <div className="relative mt-6 grid gap-3 border-t border-white/10 pt-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400">Saldo anterior</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-white">
            {formatCurrency(previousBalance)}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-slate-400">Impacto do mês</p>
          <p
            className={cn(
              "mt-1 flex items-center gap-1.5 text-lg font-semibold tabular-nums",
              impactPositive ? "text-emerald-400" : "text-rose-400",
            )}
          >
            <TrendIcon positive={impactPositive} />
            {formatCurrency(currentMonthBalance)}
          </p>
        </div>
      </div>
    </section>
  );
}
