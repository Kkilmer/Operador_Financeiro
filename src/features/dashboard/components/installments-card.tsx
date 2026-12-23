import Link from "next/link";

import { DashboardInstallmentPreview } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type InstallmentsCardProps = {
  totalInstallments: number;
  items: DashboardInstallmentPreview[];
};

export function InstallmentsCard({
  totalInstallments,
  items,
}: InstallmentsCardProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-500/40 to-transparent"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
            Compromissos
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">Parcelas do mês</p>
          <p className="mt-1 text-sm text-zinc-400">Compromissos que já pesam no mês atual.</p>
        </div>
        <p className="shrink-0 text-lg font-semibold tabular-nums text-amber-300">
          {formatCurrency(totalInstallments)}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40 px-4 py-5 text-sm text-zinc-400">
            Nenhuma parcela para este mês.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-zinc-800/80 bg-zinc-950/40 px-4 py-3 transition-colors hover:border-amber-500/30"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-100">{item.cardName}</p>
                  <p className="mt-1 text-xs text-zinc-400">{item.installmentLabel}</p>
                </div>
                <p className="shrink-0 text-base font-semibold tabular-nums text-zinc-100">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <Link
        href="/parcelas"
        className="mt-5 inline-flex min-h-10 items-center rounded-full border border-zinc-700 bg-zinc-950/60 px-4 text-sm font-medium text-zinc-200 transition hover:border-amber-400/40 hover:bg-zinc-800"
      >
        Ver mais
      </Link>
    </section>
  );
}
