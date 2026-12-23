"use client";

import { useState } from "react";

import { StatementShuffleCards } from "@/features/dashboard/components/statement-shuffle-cards";
import {
  DashboardAvailableCashBreakdownGroup,
  DashboardCashAndCardSummary,
} from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

type CashAndCardSummaryCardProps = {
  summary: DashboardCashAndCardSummary;
};

function MetricCard({
  label,
  value,
  tone,
  helperText,
  isExpanded,
  controls,
  onToggle,
}: {
  label: string;
  value: number;
  tone: "positive" | "warning" | "neutral";
  helperText?: string | null;
  isExpanded?: boolean;
  controls?: string;
  onToggle?: () => void;
}) {
  const accent =
    tone === "positive"
      ? { border: "border-emerald-500/25", glow: "from-emerald-500/20", value: "text-emerald-300", action: "text-emerald-300" }
      : tone === "warning"
        ? { border: "border-amber-500/25", glow: "from-amber-500/20", value: "text-amber-300", action: "text-amber-300" }
        : { border: "border-indigo-500/20", glow: "from-indigo-500/20", value: "text-zinc-100", action: "text-indigo-300" };

  const className = cn(
    "relative overflow-hidden rounded-2xl border bg-zinc-950/50 p-4 text-left transition-colors",
    accent.border,
    onToggle && "w-full cursor-pointer hover:border-indigo-400/50 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-zinc-950",
  );
  const content = (
    <>
      <div
        aria-hidden="true"
        className={cn("pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r to-transparent", accent.glow)}
      />
      <p className="text-xs font-medium uppercase tracking-[0.12em] text-zinc-400">{label}</p>
      <p className={cn("mt-2 text-2xl font-semibold tracking-tight tabular-nums", accent.value)}>
        {formatCurrency(value)}
      </p>
      {helperText ? <p className="mt-1 text-xs leading-5 text-zinc-500">{helperText}</p> : null}
      {onToggle ? (
        <span className={cn("mt-3 inline-flex text-xs font-semibold", accent.action)}>
          {isExpanded ? "▲ Ocultar detalhes" : "▼ Ver detalhes"}
        </span>
      ) : null}
    </>
  );

  if (onToggle) {
    return (
      <button
        type="button"
        data-outline-card
        aria-expanded={isExpanded}
        aria-controls={controls}
        onClick={onToggle}
        className={className}
      >
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}

function formatOutflow(value: number) {
  return value > 0 ? formatCurrency(-value) : formatCurrency(0);
}

function BreakdownValueLine({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "positive" | "negative" | "neutral";
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs">
      <span className="text-zinc-400">{label}</span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          tone === "positive" && "text-emerald-300",
          tone === "negative" && "text-rose-300",
          tone === "neutral" && "text-zinc-100",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function AvailableCashBreakdownCard({ group }: { group: DashboardAvailableCashBreakdownGroup }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 px-4 py-3">
      <p className="font-semibold text-zinc-100">{group.label}</p>
      <div className="mt-3 space-y-2">
        <BreakdownValueLine
          label="Saldo anterior"
          value={formatCurrency(group.previousBalance)}
          tone={group.previousBalance >= 0 ? "positive" : "negative"}
        />
        <BreakdownValueLine label="Entradas do período" value={formatCurrency(group.income)} tone="positive" />
        <BreakdownValueLine label="Saídas pagas do período" value={formatOutflow(group.expenses)} tone="negative" />
        <BreakdownValueLine label="Guardado/reserva do período" value={formatOutflow(group.saved)} tone="negative" />
      </div>
      <div className="mt-3 border-t border-zinc-800 pt-3">
        <BreakdownValueLine
          label="Saldo disponível"
          value={formatCurrency(group.net)}
          tone={group.net >= 0 ? "positive" : "negative"}
        />
      </div>
    </div>
  );
}

export function CashAndCardSummaryCard({ summary }: CashAndCardSummaryCardProps) {
  const [cashDetailsOpen, setCashDetailsOpen] = useState(false);
  const [invoiceDetailsOpen, setInvoiceDetailsOpen] = useState(false);
  const projectedTone = summary.projectedAfterNextInvoice >= 0 ? "positive" : "warning";
  const hasFutureInvoices = summary.futureInvoiceMonthGroups.length > 0;
  const hasAvailableCashDetails = summary.availableCashBreakdown.people.length > 0;
  const invoiceItemsById = new Map(
    summary.futureInvoiceMonthGroups
      .flatMap((group) => group.invoices)
      .map((invoice) => [invoice.id, invoice.items]),
  );
  const nextInvoiceShuffleCards = summary.nextInvoiceCards.map((card) => ({
    id: card.id,
    cardName: card.cardName,
    dueDateLabel: card.dueDateLabel,
    amount: card.amount,
    items: invoiceItemsById.get(card.id) ?? [],
  }));

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent"
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">
            Visão consolidada
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">
            Resumo de caixa e cartão
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            Veja o caixa real, a próxima fatura e o impacto dos compromissos no cartão.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Saldo disponível hoje"
          value={summary.availableCash}
          tone="positive"
          helperText="Saldo anterior mais movimentações quitadas do período selecionado."
          isExpanded={cashDetailsOpen}
          controls="available-cash-details"
          onToggle={() => setCashDetailsOpen((current) => !current)}
        />
        <MetricCard
          label="Próxima fatura a pagar"
          value={summary.nextInvoiceTotal}
          tone="warning"
          helperText={
            summary.nextInvoiceMonthLabel
              ? `${summary.nextInvoiceMonthLabel} - vence ${summary.nextInvoiceDueDateLabel}`
              : "Nenhuma fatura pendente."
          }
          isExpanded={invoiceDetailsOpen}
          controls="next-invoice-details"
          onToggle={hasFutureInvoices ? () => setInvoiceDetailsOpen((current) => !current) : undefined}
        />
        <MetricCard
          label="Compromissos futuros no cartão"
          value={summary.futureCardCommitments}
          tone="neutral"
          helperText="Valor total ainda comprometido em cartões."
        />
        <MetricCard
          label="Saldo projetado"
          value={summary.projectedAfterNextInvoice}
          tone={projectedTone}
          helperText="Estimativa após quitar a próxima fatura."
        />
      </div>

      {cashDetailsOpen ? (
        <div id="available-cash-details" className="mt-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-emerald-200">Detalhamento do saldo disponível</p>
              <p className="mt-1 text-xs text-zinc-400">
                Saldo anterior somado às entradas do período, menos saídas pagas e reservas do período.
              </p>
            </div>
            <p className="text-sm font-semibold tabular-nums text-emerald-300">
              Total: {formatCurrency(summary.availableCashBreakdown.totals.net)}
            </p>
          </div>

          {!hasAvailableCashDetails ? (
            <div className="mt-3 rounded-2xl border border-zinc-800 bg-zinc-950/50 px-4 py-4 text-sm text-zinc-400">
              Nenhum lançamento quitado encontrado para compor o saldo disponível.
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">Por titular</p>
                <div className="mt-3 grid gap-3 lg:grid-cols-2">
                  {summary.availableCashBreakdown.people.map((person) => (
                    <AvailableCashBreakdownCard key={person.id} group={person} />
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 px-4 py-3">
                <p className="text-sm font-semibold text-zinc-100">Total consolidado</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  <BreakdownValueLine
                    label="Saldo anterior"
                    value={formatCurrency(summary.availableCashBreakdown.totals.previousBalance)}
                    tone={summary.availableCashBreakdown.totals.previousBalance >= 0 ? "positive" : "negative"}
                  />
                  <BreakdownValueLine
                    label="Entradas"
                    value={formatCurrency(summary.availableCashBreakdown.totals.income)}
                    tone="positive"
                  />
                  <BreakdownValueLine
                    label="Saídas"
                    value={formatOutflow(summary.availableCashBreakdown.totals.expenses)}
                    tone="negative"
                  />
                  <BreakdownValueLine
                    label="Guardado"
                    value={formatOutflow(summary.availableCashBreakdown.totals.saved)}
                    tone="negative"
                  />
                  <BreakdownValueLine
                    label="Saldo"
                    value={formatCurrency(summary.availableCashBreakdown.totals.net)}
                    tone={summary.availableCashBreakdown.totals.net >= 0 ? "positive" : "negative"}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {invoiceDetailsOpen && hasFutureInvoices ? (
        <div id="next-invoice-details" className="mt-4 space-y-4">
          {summary.nextInvoiceCards.length > 0 ? (
            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-amber-200">Cartões da próxima fatura</p>
                  <p className="mt-1 text-xs text-zinc-400">
                    {summary.nextInvoiceMonthLabel} • vence {summary.nextInvoiceDueDateLabel}
                  </p>
                </div>
                <p className="text-sm font-semibold tabular-nums text-amber-300">
                  {formatCurrency(summary.nextInvoiceTotal)}
                </p>
              </div>

              <div className="mt-3">
                <StatementShuffleCards cards={nextInvoiceShuffleCards} />
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-zinc-100">Detalhes das faturas</p>
              <p className="mt-1 text-xs text-zinc-400">Valores previstos em cartões ainda não quitados.</p>
            </div>
          </div>

          {summary.futureInvoiceMonthGroups.map((monthGroup) => (
            <div key={monthGroup.monthKey} className="rounded-2xl border border-zinc-800 bg-zinc-950/40 p-4">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-zinc-100">{monthGroup.monthLabel}</p>
                  <p className="text-sm text-zinc-400">Total: {formatCurrency(monthGroup.total)}</p>
                </div>
              </div>

              <div className="mt-3 grid gap-3 lg:grid-cols-2">
                {monthGroup.invoices.map((invoice) => (
                  <div key={invoice.id} className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 px-4 py-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="font-semibold text-zinc-100">{invoice.cardName}</p>
                        <p className="mt-1 text-xs text-zinc-400">Vence: {invoice.dueDateLabel}</p>
                      </div>
                      <p className="text-base font-semibold tabular-nums text-zinc-100">{formatCurrency(invoice.amount)}</p>
                    </div>

                    <div className="mt-3 space-y-2">
                      {invoice.items.map((item) => (
                        <div key={item.id} className="rounded-xl border border-zinc-800 bg-zinc-950/50 px-3 py-2">
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                            <div>
                              <p className="text-sm font-medium text-zinc-200">{item.description}</p>
                              {item.installmentLabel ? (
                                <p className="mt-1 text-xs text-zinc-500">
                                  Parcela: {item.installmentLabel} • Última parcela: {item.lastInstallmentLabel}
                                </p>
                              ) : (
                                <p className="mt-1 text-xs text-zinc-500">
                                  Fatura: {item.invoiceMonthLabel} • Vence: {item.dueDateLabel}
                                </p>
                              )}
                            </div>
                            <p className="text-sm font-semibold tabular-nums text-zinc-100">{formatCurrency(item.amount)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
