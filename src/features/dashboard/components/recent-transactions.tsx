"use client";

import { EntryType } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { DashboardRecentEntry } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type RecentTransactionsProps = {
  items: DashboardRecentEntry[];
};

export function RecentTransactions({ items }: RecentTransactionsProps) {
  function getEntryPresentation(type: EntryType) {
    switch (type) {
      case EntryType.INCOME:
        return {
          label: "Entrada",
          tone: "emerald" as const,
          amountClassName: "text-emerald-300",
          prefix: "+",
        };
      case EntryType.SAVED:
        return {
          label: "Guardado",
          tone: "sky" as const,
          amountClassName: "text-sky-300",
          prefix: "",
        };
      default:
        return {
          label: "Saída",
          tone: "slate" as const,
          amountClassName: "text-rose-300",
          prefix: "-",
        };
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/40 to-transparent"
      />
      <div className="mb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-300">
          Atividade recente
        </p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">Últimos lançamentos</p>
        <p className="mt-1 text-sm text-zinc-400">
          Um resumo rápido do que entrou, saiu ou foi guardado.
        </p>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40 px-4 py-5 text-sm text-zinc-400">
            Nenhum lançamento recente neste mês.
          </div>
        ) : (
          items.map((item) => {
            const presentation = getEntryPresentation(item.type);

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-950/40 px-4 py-3 transition-colors hover:border-zinc-700"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-medium text-zinc-100">{item.description}</h3>
                      <Badge tone={presentation.tone}>{presentation.label}</Badge>
                    </div>
                    <div className="mt-1 space-y-1 text-xs text-zinc-400">
                      <p>
                        {item.personName} • {item.accountName}
                      </p>
                      <p>
                        {item.categoryName ?? "Sem categoria"} • {item.eventDateLabel}
                      </p>
                    </div>
                  </div>
                  <p className={`shrink-0 text-base font-semibold tabular-nums ${presentation.amountClassName}`}>
                    {presentation.prefix ? `${presentation.prefix} ` : ""}
                    {formatCurrency(item.amount)}
                  </p>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
