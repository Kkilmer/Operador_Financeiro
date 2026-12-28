"use client";

import { useEffect, useState } from "react";

import { SectionCard } from "@/components/ui/section-card";
import { DashboardCategoryExpenseItem } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type CategoryExpensesChartProps = {
  items: DashboardCategoryExpenseItem[];
};

const PAGE_SIZE = 5;

function formatPercentage(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 1,
    minimumFractionDigits: value % 1 === 0 ? 0 : 1,
  }).format(value);
}

export function CategoryExpensesChart({ items }: CategoryExpensesChartProps) {
  const [page, setPage] = useState(1);
  const topCategory = items[0] ?? null;
  const totalExpense = items.reduce((sum, item) => sum + item.total, 0);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const pageItems = items.slice(startIndex, startIndex + PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [items]);

  return (
    <SectionCard
      title="Gastos por categoria"
      description="Veja quais categorias tiveram maior peso nas saídas do mês."
    >
      {items.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/40 px-4 py-6 text-sm text-zinc-400">
          Nenhum gasto registrado neste mês.
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            {topCategory ? (
              <div className="relative overflow-hidden rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-rose-300">
                  Maior gasto
                </p>
                <p className="mt-2 truncate text-base font-semibold text-zinc-100">{topCategory.label}</p>
                <p className="mt-1 text-sm font-medium tabular-nums text-rose-300">
                  {formatCurrency(topCategory.total)} ({formatPercentage(topCategory.percentage)}%)
                </p>
              </div>
            ) : null}

            <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
                Total das saídas
              </p>
              <p className="mt-2 text-base font-semibold tabular-nums text-zinc-100">
                {formatCurrency(totalExpense)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {pageItems.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-950/40 px-4 py-3 transition-colors hover:border-zinc-700"
                title={`${item.label} — ${formatCurrency(item.total)} — ${formatPercentage(item.percentage)}%`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="inline-block size-3 shrink-0 rounded-full ring-2 ring-zinc-900"
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-100">{item.label}</p>
                      <p className="text-sm tabular-nums text-zinc-400">{formatCurrency(item.total)}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold tabular-nums text-zinc-200">
                      {formatPercentage(item.percentage)}%
                    </p>
                    <p className="text-[11px] text-zinc-500">do total</p>
                  </div>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.min(Math.max(item.percentage, 0), 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/80 pt-3">
              <p className="text-xs text-zinc-400">
                Mostrando {startIndex + 1}–{Math.min(startIndex + PAGE_SIZE, items.length)} de{" "}
                {items.length} categorias
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex min-h-9 items-center justify-center rounded-full border border-zinc-700 px-3.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Anterior
                </button>
                <span className="min-w-20 text-center text-xs font-medium tabular-nums text-zinc-300">
                  Página {safePage} de {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex min-h-9 items-center justify-center rounded-full border border-zinc-700 px-3.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Próxima
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </SectionCard>
  );
}
