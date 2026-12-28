"use client";

import { useMemo } from "react";

import {
  KonnixTimeSeriesChart,
  TimeSeriesPoint,
  TimeSeriesSeries,
  TimeSeriesStat,
} from "@/components/ui/time-series-chart";
import { DashboardMonthlyFlowItem } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type MonthlyFlowChartProps = {
  items: DashboardMonthlyFlowItem[];
  chartYear: number;
  availableYears: number[];
  selectedMonth: string;
};

const series: TimeSeriesSeries[] = [
  { key: "income", label: "Entradas", color: "#34d399" },
  { key: "expense", label: "Saídas", color: "#fb7185" },
];

export function MonthlyFlowChart({
  items,
  chartYear,
  availableYears,
  selectedMonth,
}: MonthlyFlowChartProps) {
  const { points, stats } = useMemo(() => {
    const chartPoints: TimeSeriesPoint[] = items.map((item) => ({
      key: item.monthKey,
      label: item.monthLabel,
      values: { income: item.income, expense: item.expense },
    }));

    const totalIncome = items.reduce((sum, item) => sum + item.income, 0);
    const totalExpense = items.reduce((sum, item) => sum + item.expense, 0);
    const months = Math.max(1, items.length);

    const chartStats: TimeSeriesStat[] = [
      { label: "Total entradas", value: formatCurrency(totalIncome) },
      { label: "Total saídas", value: formatCurrency(totalExpense) },
      { label: "Resultado do ano", value: formatCurrency(totalIncome - totalExpense) },
      { label: "Média movimentada/mês", value: formatCurrency((totalIncome + totalExpense) / months) },
    ];

    return { points: chartPoints, stats: chartStats };
  }, [items]);

  return (
    <KonnixTimeSeriesChart
      title="Entradas e saídas por mês"
      description="Compare o que entrou e o que saiu ao longo do ano selecionado."
      action={
        <form method="get" className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="month" value={selectedMonth} />
          <select
            name="year"
            defaultValue={String(chartYear)}
            aria-label="Ano do gráfico"
            className="timeseries-period-select"
          >
            {availableYears.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="timeseries-period-select font-semibold"
          >
            Aplicar ano
          </button>
        </form>
      }
      points={points}
      series={series}
      stats={stats}
    />
  );
}
