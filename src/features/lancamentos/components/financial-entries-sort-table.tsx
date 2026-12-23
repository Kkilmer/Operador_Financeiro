"use client";

import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type SortableEntryRow = {
  id: string;
  label: string;
  description: ReactNode;
  date: string;
  time: string;
  person: string;
  account: string;
  category: string;
  type: ReactNode;
  status: ReactNode;
  actions: ReactNode;
  amount: string;
  amountClassName: string;
};

type FinancialEntriesSortTableProps = {
  rows: SortableEntryRow[];
};

function ChevronUp() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-3.5"
    >
      <polyline points="18 15 12 9 6 15" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-3.5"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function FinancialEntriesSortTable({ rows }: FinancialEntriesSortTableProps) {
  const [orderedRows, setOrderedRows] = useState<SortableEntryRow[]>(rows);

  useEffect(() => {
    setOrderedRows(rows);
  }, [rows]);

  const isReordered = orderedRows.some((row, index) => row.id !== rows[index]?.id);

  function shiftRow(id: string, direction: "up" | "down") {
    setOrderedRows((current) => {
      const index = current.findIndex((row) => row.id === id);
      if (index < 0) return current;

      const target = direction === "up" ? index - 1 : index + 1;
      if (target < 0 || target >= current.length) return current;

      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
        <span>Use as setas para reorganizar a ordem das movimentações.</span>
        {isReordered ? (
          <button
            type="button"
            onClick={() => setOrderedRows(rows)}
            className="inline-flex min-h-8 items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-3 py-1 font-medium text-indigo-300 transition hover:bg-indigo-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            Restaurar ordem
          </button>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950/40">
        <table className="min-w-full divide-y divide-zinc-800 text-sm">
          <thead className="bg-zinc-950/80">
            <tr className="text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
              <th className="w-10 py-3 pl-3 pr-1 font-medium" aria-label="Ordenar linhas" />
              <th className="py-3 pr-4 font-medium">Descrição</th>
              <th className="py-3 pr-4 font-medium">Data/Hora</th>
              <th className="py-3 pr-4 font-medium">Pessoa</th>
              <th className="py-3 pr-4 font-medium">Conta</th>
              <th className="py-3 pr-4 font-medium">Categoria</th>
              <th className="py-3 pr-4 font-medium">Tipo</th>
              <th className="py-3 pr-4 font-medium">Status</th>
              <th className="py-3 pr-4 font-medium">Ações</th>
              <th className="py-3 pl-4 pr-4 text-right font-medium">Valor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {orderedRows.map((row, index) => (
              <motion.tr
                key={row.id}
                layoutId={`entry-row-${row.id}`}
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
                className="align-top transition-colors hover:bg-zinc-800/30"
              >
                <td className="py-4 pl-3 pr-1">
                  <div className="flex flex-col">
                    <button
                      type="button"
                      aria-label={`Mover ${row.label} para cima`}
                      disabled={index === 0}
                      onClick={() => shiftRow(row.id, "up")}
                      className="rounded p-0.5 text-zinc-500 transition-colors hover:text-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronUp />
                    </button>
                    <button
                      type="button"
                      aria-label={`Mover ${row.label} para baixo`}
                      disabled={index === orderedRows.length - 1}
                      onClick={() => shiftRow(row.id, "down")}
                      className="rounded p-0.5 text-zinc-500 transition-colors hover:text-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ChevronDown />
                    </button>
                  </div>
                </td>
                <td className="py-4 pr-4">{row.description}</td>
                <td className="whitespace-nowrap py-4 pr-4 text-zinc-400">
                  <p className="font-medium text-zinc-200">{row.date}</p>
                  <p className="text-xs text-zinc-500">{row.time}</p>
                </td>
                <td className="py-4 pr-4 text-zinc-300">{row.person}</td>
                <td className="py-4 pr-4 text-zinc-300">{row.account}</td>
                <td className="py-4 pr-4 text-zinc-300">{row.category}</td>
                <td className="py-4 pr-4">{row.type}</td>
                <td className="py-4 pr-4">{row.status}</td>
                <td className="py-4 pr-4">{row.actions}</td>
                <td className={cn("whitespace-nowrap py-4 pl-4 pr-4 text-right font-semibold tabular-nums", row.amountClassName)}>
                  {row.amount}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
