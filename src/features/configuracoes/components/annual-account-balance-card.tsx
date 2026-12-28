"use client";

import { useMemo, useState } from "react";

import { formatCurrency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

export type AnnualAccountBalanceRow = {
  accountId: string;
  accountName: string;
  accountType: string;
  income: number;
  expense: number;
  saved: number;
  net: number;
  entryCount: number;
};

export type AnnualAccountBalanceGroup = {
  year: number;
  totals: {
    income: number;
    expense: number;
    saved: number;
    net: number;
    entryCount: number;
  };
  accounts: AnnualAccountBalanceRow[];
};

const accountTypeLabels: Record<string, string> = {
  CHECKING: "Conta corrente",
  SAVINGS: "Poupança",
  CASH: "Dinheiro",
  DIGITAL_WALLET: "Carteira digital",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Cartão de débito",
  MULTIPLE_CARD: "Cartão múltiplo",
  INVESTMENT: "Investimento",
  OTHER: "Outro",
};

type AnnualAccountBalanceCardProps = {
  groups: AnnualAccountBalanceGroup[];
};

export function AnnualAccountBalanceCard({ groups }: AnnualAccountBalanceCardProps) {
  const defaultYear = groups[0]?.year ?? new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);

  const activeGroup = useMemo(
    () => groups.find((group) => group.year === selectedYear) ?? groups[0] ?? null,
    [groups, selectedYear],
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
            Consolidado anual
          </p>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">
            Balanço das contas anuais
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Soma dos lançamentos ativos (exceto cancelados) agrupados por ano e por conta.
          </p>
        </div>

        {groups.length > 1 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {groups.map((group) => {
              const active = activeGroup?.year === group.year;
              return (
                <button
                  key={group.year}
                  type="button"
                  onClick={() => setSelectedYear(group.year)}
                  className={cn(
                    "min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                    active
                      ? "border-indigo-500/40 bg-gradient-to-r from-violet-600 to-indigo-600 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100",
                  )}
                >
                  {group.year}
                </button>
              );
            })}
          </div>
        ) : activeGroup ? (
          <span className="inline-flex w-fit items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold tabular-nums text-slate-700">
            Ano {activeGroup.year}
          </span>
        ) : null}
      </div>

      {!activeGroup || activeGroup.accounts.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
          Nenhum lançamento ativo encontrado para montar o balanço anual das contas.
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Entradas ({activeGroup.year})
              </p>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-emerald-700">
                {formatCurrency(activeGroup.totals.income)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Saídas ({activeGroup.year})
              </p>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-rose-700">
                {formatCurrency(activeGroup.totals.expense)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Guardado ({activeGroup.year})
              </p>
              <p className="mt-1.5 text-lg font-semibold tabular-nums text-sky-700">
                {formatCurrency(activeGroup.totals.saved)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Saldo do ano
              </p>
              <p
                className={cn(
                  "mt-1.5 text-lg font-semibold tabular-nums",
                  activeGroup.totals.net >= 0 ? "text-emerald-700" : "text-rose-700",
                )}
              >
                {formatCurrency(activeGroup.totals.net)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-[0.12em] text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Conta</th>
                  <th className="px-4 py-3 font-semibold">Tipo</th>
                  <th className="px-4 py-3 text-right font-semibold">Lanç.</th>
                  <th className="px-4 py-3 text-right font-semibold">Entradas</th>
                  <th className="px-4 py-3 text-right font-semibold">Saídas</th>
                  <th className="px-4 py-3 text-right font-semibold">Guardado</th>
                  <th className="px-4 py-3 text-right font-semibold">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {activeGroup.accounts.map((row) => (
                  <tr key={row.accountId} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-900">{row.accountName}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {accountTypeLabels[row.accountType] ?? row.accountType}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-slate-600">
                      {row.entryCount}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-emerald-700">
                      {formatCurrency(row.income)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-rose-700">
                      {formatCurrency(row.expense)}
                    </td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-sky-700">
                      {formatCurrency(row.saved)}
                    </td>
                    <td
                      className={cn(
                        "px-4 py-3 text-right font-semibold tabular-nums",
                        row.net >= 0 ? "text-emerald-700" : "text-rose-700",
                      )}
                    >
                      {formatCurrency(row.net)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
