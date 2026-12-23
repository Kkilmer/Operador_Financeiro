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
        <section className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-4 text-sm font-medium text-emerald-300">
          {successMessage}
        </section>
      ) : null}

      <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-950 px-5 py-6 shadow-panel sm:px-7 sm:py-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-indigo-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
        />
        <div className="relative space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-indigo-300">Home</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
              Resumo do mês
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
              Veja rapidamente saldo disponível, entradas, saídas, dinheiro guardado, parcelas do mês e os últimos lançamentos.
            </p>
          </div>

          <MonthSelectorCards selectedMonth={summary.referenceMonth} selectedYear={params?.year} />
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.05fr,1fr]">
        <BalanceCard
          value={summary.balance}
          previousBalance={summary.previousBalance}
          currentMonthBalance={summary.currentMonthBalance}
        />
        <div className="grid gap-4 sm:grid-cols-2">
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
        {summary.recentEntries.length === 0 ? (
          <SectionCard
            title="Últimos lançamentos"
            description="Os registros mais recentes do mês filtrado."
          >
            <EmptyState
              title="Nenhum lançamento neste mês"
              description="Crie o primeiro lançamento para começar a acompanhar seu resumo financeiro."
              ctaHref="/lancamentos/novo"
              ctaLabel="Criar lançamento"
            />
          </SectionCard>
        ) : (
          <RecentTransactions items={summary.recentEntries} />
        )}
      </section>
    </main>
  );
}
