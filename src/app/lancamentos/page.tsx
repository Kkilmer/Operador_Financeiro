import Link from "next/link";
import {
  EntryFrequencyProfile,
  EntryType,
  PaymentMethod,
  SettlementStatus,
} from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { MonthSelectorCards } from "@/features/dashboard/components/month-selector-cards";
import { FinancialEntriesSortTable } from "@/features/lancamentos/components/financial-entries-sort-table";
import { FinancialEntryFilters } from "@/features/lancamentos/components/financial-entry-filters";
import { FinancialEntryRemoveButton } from "@/features/lancamentos/components/financial-entry-remove-button";
import { EntryStatusCell } from "@/features/lancamentos/components/entry-status-cell";
import {
  FinancialEntryListFilters,
  listFinancialEntries,
} from "@/features/lancamentos/services/list-financial-entries";
import {
  getEntryTypePresentation,
  getPaymentMethodLabel,
} from "@/features/lancamentos/utils/financial-entry-presentations";
import { requireCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { formatCurrency } from "@/lib/utils/currency";
import { formatMonthYear } from "@/lib/utils/date";

type FinancialEntriesPageProps = {
  searchParams?: Promise<{
    month?: string;
    status?: string;
    entryStatus?: string;
    type?: string;
    recurrence?: string;
    installment?: string;
    accountId?: string;
    paymentMethod?: string;
    categoryId?: string;
    personId?: string;
  }>;
};

function isEnumValue<T extends Record<string, string>>(enumObject: T, value?: string): value is T[keyof T] {
  return Boolean(value && Object.values(enumObject).includes(value));
}

function parseFilters(params?: Awaited<FinancialEntriesPageProps["searchParams"]>): FinancialEntryListFilters {
  return {
    settlementStatus: isEnumValue(SettlementStatus, params?.entryStatus)
      ? params.entryStatus
      : undefined,
    type: isEnumValue(EntryType, params?.type) ? params.type : undefined,
    recurrence: isEnumValue(EntryFrequencyProfile, params?.recurrence)
      ? params.recurrence
      : undefined,
    isInstallment:
      params?.installment === "parcelados"
        ? true
        : params?.installment === "nao-parcelados"
          ? false
          : undefined,
    accountId: params?.accountId || undefined,
    paymentMethod: isEnumValue(PaymentMethod, params?.paymentMethod)
      ? params.paymentMethod
      : undefined,
    categoryId: params?.categoryId || undefined,
    personId: params?.personId || undefined,
  };
}

function hasActiveFilters(filters: FinancialEntryListFilters) {
  return Object.values(filters).some((value) => value !== undefined && value !== "");
}

function formatEntryDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function formatEntryTime(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function FinancialEntriesPage({ searchParams }: FinancialEntriesPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const selectedMonth =
    params?.month && /^\d{4}-\d{2}$/.test(params.month)
      ? params.month
      : `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`;
  const filters = parseFilters(params);
  const userId = await requireCurrentUserId();
  const [entries, people, accounts, categories, paymentMethods] = await Promise.all([
    listFinancialEntries(selectedMonth, filters),
    prisma.person.findMany({
      where: { userId, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.financialAccount.findMany({
      where: { userId, isActive: true },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        ownerPerson: {
          select: { name: true },
        },
      },
    }),
    prisma.category.findMany({
      where: { userId, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.paymentMethodOption.findMany({
      where: { userId, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, paymentMethod: true },
    }),
  ]);
  const status = params?.status;
  const [year, month] = selectedMonth.split("-").map(Number);
  const referenceDate = new Date(year, month - 1, 1);
  const hasFilters = hasActiveFilters(filters);
  const preservedMonthFilters = {
    entryStatus: filters.settlementStatus,
    type: filters.type,
    recurrence: filters.recurrence,
    installment:
      typeof filters.isInstallment === "boolean"
        ? filters.isInstallment
          ? "parcelados"
          : "nao-parcelados"
        : undefined,
    accountId: filters.accountId,
    paymentMethod: filters.paymentMethod,
    categoryId: filters.categoryId,
    personId: filters.personId,
  };
  const tableTotals = entries.reduce(
    (totals, entry) => {
      const amount = Number(entry.amount);
      if (entry.type === EntryType.INCOME) totals.income += amount;
      else if (entry.type === EntryType.EXPENSE) totals.expense += amount;
      else totals.saved += amount;
      return totals;
    },
    { income: 0, expense: 0, saved: 0 },
  );
  const tableRows = entries.map((entry) => {
    const presentation = getEntryTypePresentation(entry.type);

    return {
      id: entry.id,
      label: entry.description,
      description: (
        <div className="space-y-1.5">
          <p className="font-medium text-zinc-100">{entry.description}</p>
          <div className="flex flex-wrap gap-2">
            {entry.isInstallment ? (
              <Badge tone="amber">
                {entry.installment
                  ? `${entry.installment.number}/${entry.installment.installmentPurchase.installmentCount}`
                  : "Compra parcelada"}
              </Badge>
            ) : null}
            {entry.type === EntryType.EXPENSE && entry.frequencyProfile === "FIXED" ? (
              <Badge tone="emerald">Fixo</Badge>
            ) : null}
            {entry.type === EntryType.EXPENSE ? (
              <Badge tone="slate">{getPaymentMethodLabel(entry.paymentMethod)}</Badge>
            ) : null}
          </div>
        </div>
      ),
      date: formatEntryDate(entry.eventDate),
      time: formatEntryTime(entry.createdAt),
      person: entry.person.name,
      account: entry.account.name,
      category: entry.category?.name ?? "Sem categoria",
      type: <Badge tone={presentation.tone}>{presentation.label}</Badge>,
      status: (
        <EntryStatusCell
          entryId={entry.id}
          type={entry.type}
          settlementStatus={entry.settlementStatus}
        />
      ),
      actions: (
        <div className="flex flex-wrap gap-1.5">
          <Link
            href={`/lancamentos/${entry.id}/editar`}
            title="Editar"
            aria-label="Editar lançamento"
            className="inline-flex size-9 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/60 text-zinc-200 transition hover:border-indigo-400/50 hover:bg-zinc-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <svg
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
              viewBox="0 0 24 24"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="size-4"
            >
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </Link>
          <FinancialEntryRemoveButton
            entryId={entry.id}
            isInstallment={entry.isInstallment}
          />
        </div>
      ),
      amount: formatCurrency(Number(entry.amount)),
      amountClassName: presentation.amountClassName,
    };
  });

  return (
    <main className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-950 px-5 py-6 shadow-panel sm:px-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-indigo-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
        />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-indigo-300">
              Lançamentos
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-50">
              {formatMonthYear(referenceDate)}
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Veja entradas, saídas, valores guardados e parcelas do mês selecionado.
            </p>
          </div>

          <Link
            href="/lancamentos/novo"
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-950/40 transition hover:from-violet-500 hover:to-indigo-500"
          >
            Novo lançamento
          </Link>
        </div>
      </section>

      <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 px-4 py-3">
        <MonthSelectorCards
          selectedMonth={selectedMonth}
          basePath="/lancamentos"
          queryParams={preservedMonthFilters}
          includeYearParam={false}
          helperText="Escolha o mês para atualizar a listagem sem perder os filtros aplicados."
          compact
        />
      </div>

      {status === "created" ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          Pronto! Seu lançamento foi salvo e já entrou nas movimentações do mês.
        </div>
      ) : status === "updated" ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          Pronto! O lançamento foi atualizado.
        </div>
      ) : status === "removed" ? (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          Pronto! O lançamento foi removido com segurança da sua visualização.
        </div>
      ) : null}

      <FinancialEntryFilters
        selectedMonth={selectedMonth}
        filters={filters}
        people={people.map((person) => ({
          id: person.id,
          label: person.name,
        }))}
        accounts={accounts.map((account) => ({
          id: account.id,
          label: account.ownerPerson ? `${account.name} - ${account.ownerPerson.name}` : account.name,
        }))}
        categories={categories.map((category) => ({
          id: category.id,
          label: category.name,
        }))}
        paymentMethods={paymentMethods.map((paymentMethod) => ({
          id: paymentMethod.id,
          label: paymentMethod.name,
          paymentMethod: paymentMethod.paymentMethod,
        }))}
      />

      <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"
        />
        <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">
              Extrato do período
            </p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">
              Movimentações do mês
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              A listagem respeita o mês escolhido para você consultar qualquer período com movimentação.
            </p>
          </div>

          {entries.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center rounded-full border border-zinc-700 bg-zinc-950/60 px-3 py-1.5 font-medium tabular-nums text-zinc-300">
                {entries.length} {entries.length === 1 ? "lançamento" : "lançamentos"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 font-medium tabular-nums text-emerald-300">
                Entradas {formatCurrency(tableTotals.income)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 font-medium tabular-nums text-rose-300">
                Saídas {formatCurrency(tableTotals.expense)}
              </span>
            </div>
          ) : null}
        </div>

        {entries.length === 0 ? (
          <EmptyState
            title={hasFilters ? "Nenhuma movimentação encontrada" : "Nenhuma movimentação neste mês"}
            description={
              hasFilters
                ? "Nenhum lançamento combina com os filtros selecionados. Ajuste os filtros ou limpe a seleção para ver todos os registros do mês."
                : "Quando houver entradas, saídas, valores guardados ou parcelas no mês selecionado, eles aparecerão aqui com pessoa, conta e categoria."
            }
            ctaHref={hasFilters ? `/lancamentos?month=${selectedMonth}` : "/lancamentos/novo"}
            ctaLabel={hasFilters ? "Limpar filtros" : "Criar lançamento"}
          />
        ) : (
          <FinancialEntriesSortTable rows={tableRows} />
        )}
      </section>
    </main>
  );
}
