import { SectionCard } from "@/components/ui/section-card";
import { DashboardPersonRankingItem } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type PersonSpendingRankingCardProps = {
  items: DashboardPersonRankingItem[];
};

function formatPercentage(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
  }).format(value);
}

export function PersonSpendingRankingCard({ items }: PersonSpendingRankingCardProps) {
  return (
    <SectionCard
      title="Ranking de gastos por pessoa"
      description="Mostra quem concentrou mais saídas no mês filtrado, sem considerar entradas, valores guardados ou transferências."
    >
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40 px-4 py-6 text-sm text-zinc-400">
          Nenhum gasto por pessoa neste mês.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-zinc-800/80 bg-zinc-950/40 px-4 py-3 transition-colors hover:border-indigo-400/30"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={
                      item.position === 1
                        ? "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 text-sm font-semibold text-amber-300"
                        : "inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800/80 text-sm font-semibold text-zinc-300"
                    }
                  >
                    {item.position}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-zinc-100">{item.name}</p>
                    <p className="text-sm tabular-nums text-zinc-400">{formatCurrency(item.total)}</p>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums text-zinc-200">
                    {formatPercentage(item.percentage)}%
                  </p>
                  <p className="text-[11px] text-zinc-500">das saídas</p>
                </div>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                  style={{ width: `${Math.min(Math.max(item.percentage, 0), 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
