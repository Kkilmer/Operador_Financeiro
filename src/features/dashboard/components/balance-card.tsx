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
        "relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-7",
        positive
          ? "border-emerald-500/25 bg-gradient-to-br from-emerald-950/40 via-zinc-900 to-zinc-950"
          : "border-rose-500/25 bg-gradient-to-br from-rose-950/40 via-zinc-900 to-zinc-950",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-16 -top-16 size-56 rounded-full blur-3xl",
          positive ? "bg-emerald-500/10" : "bg-rose-500/10",
        )}
      />

      <div className="relative space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-400">
            Saldo disponível
          </p>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
              positive
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-rose-500/30 bg-rose-500/10 text-rose-300",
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
            positive ? "text-emerald-300" : "text-rose-300",
          )}
        >
          {formatCurrency(value)}
        </p>

        <p className="max-w-md text-sm text-zinc-400">
          {positive
            ? "Depois dos gastos e do dinheiro guardado, você ainda está no positivo."
            : "Depois dos gastos e do dinheiro guardado, seu mês está negativo até agora."}
        </p>
      </div>

      <div className="relative mt-6 grid gap-3 border-t border-zinc-800 pt-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Saldo anterior</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-zinc-200">
            {formatCurrency(previousBalance)}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800/80 bg-zinc-950/50 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">Impacto do mês</p>
          <p
            className={cn(
              "mt-1 flex items-center gap-1.5 text-lg font-semibold tabular-nums",
              impactPositive ? "text-emerald-300" : "text-rose-300",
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
