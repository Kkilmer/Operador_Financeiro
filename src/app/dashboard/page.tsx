import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionCard } from "@/components/ui/section-card";
import { SummaryCard } from "@/components/ui/summary-card";
import { BalanceCard } from "@/features/dashboard/components/balance-card";
import { CashAndCardSummaryCard } from "@/features/dashboard/components/cash-and-card-summary-card";
import { CategoryExpensesChart } from "@/features/dashboard/components/category-expenses-chart";
import { InstallmentsCard } from "@/features/dashboard/components/installments-card";
import { MonthSelectorCards } from "@/features/dashboard/components/month-selector-cards";
import { MonthlyFlowChart } from "@/features/dashboard/components/monthly-flow-chart";
import { PersonSpendingRankingCard } from "@/features/dashboard/components/person-spending-ranking-card";
import { RecentTransactions } from "@/features/dashboard/components/recent-transactions";
import { SavedMoneyCard } from "@/features/dashboard/components/saved-money-card";
import { getDashboardSummary } from "@/features/dashboard/services/get-dashboard-summary";

type DashboardPageProps = {
  searchParams?: Promise<{
    month?: string;
    year?: string;
    status?: string;
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const summary = await getDashboardSummary(params?.month, params?.year);
  const successMessage =
    params?.status === "registered"
      ? "Conta criada com sucesso."
      : params?.status === "password-updated"
        ? "Senha atualizada com sucesso."
        : null;

  return (
    <main className="space-y-6">
      {successMessage ? (
        <section className="rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-700">
          {successMessage}
        </section>
      ) : null}

      <section className="space-y-6 rounded-3xl bg-ink-950 px-5 py-6 text-white sm:px-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Home</p>
            <h1 className="mt-2 text-3xl font-semibold">Resumo do mês</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Veja rapidamente saldo disponível, entradas, saídas, dinheiro guardado, parcelas do mês e os últimos lançamentos.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/lancamentos/novo"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              Novo lançamento
            </Link>
            <Link
              href={`/lancamentos?month=${summary.referenceMonth}`}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 px-5 py-2.5 text-sm font-medium text-zinc-100 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              Ver lançamentos
            </Link>
          </div>
        </div>

        <MonthSelectorCards selectedMonth={summary.referenceMonth} selectedYear={params?.year} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.35fr,0.65fr]">
        <BalanceCard
          value={summary.balance}
          previousBalance={summary.previousBalance}
          currentMonthBalance={summary.currentMonthBalance}
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <SummaryCard label="Saldo anterior" value={summary.previousBalance} />
          <SummaryCard label="Entradas do mês" value={summary.totalIncome} tone="positive" />
          <SummaryCard label="Saídas do mês" value={summary.totalExpense} tone="negative" />
          <SummaryCard label="Dinheiro guardado" value={summary.totalSaved} />
        </div>
      </section>

      <CashAndCardSummaryCard summary={summary.cashAndCardSummary} />

      <section className="grid gap-6 xl:grid-cols-[1.1fr,0.9fr]">
        <CategoryExpensesChart items={summary.categoryExpenses} />
        <SavedMoneyCard totalSaved={summary.totalSaved} items={summary.savedEntries} />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr,1.1fr]">
        <InstallmentsCard
          totalInstallments={summary.totalInstallments}
          items={summary.installmentsPreview}
        />
        <PersonSpendingRankingCard items={summary.personRanking} />
      </section>

      <section>
        <MonthlyFlowChart
          items={summary.monthlyFlow}
          chartYear={summary.chartYear}
          availableYears={summary.availableYears}
          selectedMonth={summary.referenceMonth}
        />
      </section>

      <section>
        <SectionCard
          title="Últimos lançamentos"
          description="Os registros mais recentes do mês filtrado."
        >
          {summary.recentEntries.length === 0 ? (
            <EmptyState
              title="Nenhum lançamento neste mês"
              description="Crie o primeiro lançamento para começar a acompanhar seu resumo financeiro."
              ctaHref="/lancamentos/novo"
              ctaLabel="Criar lançamento"
            />
          ) : (
            <RecentTransactions items={summary.recentEntries} />
          )}
        </SectionCard>
      </section>
    </main>
  );
}
