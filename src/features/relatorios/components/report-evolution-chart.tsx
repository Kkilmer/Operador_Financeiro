"use client";

import { useMemo } from "react";

import {
  KonnixTimeSeriesChart,
  TimeSeriesPoint,
  TimeSeriesSeries,
  TimeSeriesStat,
} from "@/components/ui/time-series-chart";
import { ReportEvolutionPoint } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";

const series: TimeSeriesSeries[] = [
  { key: "income", label: "Entradas", color: "#34d399" },
  { key: "expense", label: "Saídas", color: "#fb7185" },
  { key: "balance", label: "Saldo", color: "#818cf8" },
];

type ReportEvolutionChartProps = {
  data: ReportEvolutionPoint[];
  granularity?: "day" | "month";
};

export function ReportEvolutionChart({
  data,
  granularity = "month",
}: ReportEvolutionChartProps) {
  const { points, stats } = useMemo(() => {
    const chartPoints: TimeSeriesPoint[] = data.map((point) => ({
      key: point.key,
      label: point.label,
      values: {
        income: point.income,
        expense: point.expense,
        balance: point.balance,
      },
    }));

    const totalIncome = data.reduce((sum, point) => sum + point.income, 0);
    const totalExpense = data.reduce((sum, point) => sum + point.expense, 0);
    const finalBalance = data[data.length - 1]?.balance ?? 0;
    const buckets = Math.max(1, data.length);
    const unit = granularity === "day" ? "dia" : "mês";

    const chartStats: TimeSeriesStat[] = [
      { label: "Total entradas", value: formatCurrency(totalIncome) },
      { label: "Total saídas", value: formatCurrency(totalExpense) },
      { label: "Saldo final", value: formatCurrency(finalBalance) },
      {
        label: `Média por ${unit}`,
        value: formatCurrency((totalIncome + totalExpense) / buckets),
      },
    ];

    return { points: chartPoints, stats: chartStats };
  }, [data, granularity]);

  return (
    <KonnixTimeSeriesChart
      title="Evolução financeira"
      description="Acompanhe entradas, saídas e saldo acumulado dentro do período."
      points={points}
      series={series}
      stats={stats}
    />
  );
}
