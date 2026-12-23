"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";

import { SectionCard } from "@/components/ui/section-card";
import { DashboardMonthlyFlowItem } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type MonthlyFlowChartProps = {
  items: DashboardMonthlyFlowItem[];
  chartYear: number;
  availableYears: number[];
  selectedMonth: string;
};

const SVG_WIDTH = 760;
const SVG_HEIGHT = 280;
const PADDING_LEFT = 42;
const PADDING_RIGHT = 16;
const PADDING_TOP = 20;
const PADDING_BOTTOM = 36;

function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

function buildLinePath(points: Array<{ x: number; y: number }>) {
  if (points.length === 0) {
    return "";
  }

  return points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
}

function buildAreaPath(points: Array<{ x: number; y: number }>, baselineY: number) {
  if (points.length === 0) return "";
  const line = buildLinePath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x} ${baselineY} L ${first.x} ${baselineY} Z`;
}

export function MonthlyFlowChart({
  items,
  chartYear,
  availableYears,
  selectedMonth,
}: MonthlyFlowChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const chart = useMemo(() => {
    const maxValue = Math.max(...items.flatMap((item) => [item.income, item.expense]), 0);
    const safeMax = maxValue > 0 ? maxValue : 1;
    const innerWidth = SVG_WIDTH - PADDING_LEFT - PADDING_RIGHT;
    const innerHeight = SVG_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
    const stepX = items.length > 1 ? innerWidth / (items.length - 1) : 0;
    const baselineY = PADDING_TOP + innerHeight;

    const incomePoints = items.map((item, index) => ({
      x: PADDING_LEFT + stepX * index,
      y: PADDING_TOP + innerHeight - (item.income / safeMax) * innerHeight,
    }));

    const expensePoints = items.map((item, index) => ({
      x: PADDING_LEFT + stepX * index,
      y: PADDING_TOP + innerHeight - (item.expense / safeMax) * innerHeight,
    }));

    const gridValues = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      y: PADDING_TOP + innerHeight - ratio * innerHeight,
      value: safeMax * ratio,
    }));

    return {
      innerHeight,
      baselineY,
      incomePoints,
      expensePoints,
      gridValues,
      incomePath: buildLinePath(incomePoints),
      expensePath: buildLinePath(expensePoints),
      incomeArea: buildAreaPath(incomePoints, baselineY),
      expenseArea: buildAreaPath(expensePoints, baselineY),
    };
  }, [items]);

  const hoveredItem = hoveredIndex != null ? items[hoveredIndex] : null;
  const chartKey = `${chartYear}-${items.length}-${items.map((i) => i.income + i.expense).join(",")}`;

  return (
    <SectionCard
      title="Entradas e saídas por mês"
      description="Compare o que entrou e o que saiu ao longo do ano selecionado."
    >
      <div className="space-y-5">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <input type="hidden" name="month" value={selectedMonth} />
          <label className="flex flex-col gap-2 text-sm">
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">Ano</span>
            <select
              name="year"
              defaultValue={String(chartYear)}
              className="min-h-11 rounded-full border border-zinc-800 bg-zinc-950/60 px-4 py-2 text-sm text-zinc-200 outline-none transition focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-500/20"
            >
              {availableYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/60 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-indigo-400/50 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            Aplicar ano
          </button>
        </form>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4">
          <div className="mb-4 flex flex-wrap gap-4 text-sm text-zinc-400">
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-emerald-400" />
              Entradas
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block h-3 w-3 rounded-full bg-rose-400" />
              Saídas
            </div>
          </div>

          <div className="relative">
            <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="h-[280px] w-full overflow-visible">
              <defs>
                <linearGradient id={`income-fill-${chartYear}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id={`expense-fill-${chartYear}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {chart.gridValues.map((grid) => (
                <g key={grid.y}>
                  <line
                    x1={PADDING_LEFT}
                    y1={grid.y}
                    x2={SVG_WIDTH - PADDING_RIGHT}
                    y2={grid.y}
                    stroke="#3f3f46"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={PADDING_LEFT - 8}
                    y={grid.y + 4}
                    textAnchor="end"
                    className="fill-zinc-500 text-[10px]"
                  >
                    {formatCompactCurrency(grid.value)}
                  </text>
                </g>
              ))}

              <motion.path
                key={`income-area-${chartKey}`}
                d={chart.incomeArea}
                fill={`url(#income-fill-${chartYear})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.25 }}
              />
              <motion.path
                key={`expense-area-${chartKey}`}
                d={chart.expenseArea}
                fill={`url(#expense-fill-${chartYear})`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.35 }}
              />

              <motion.path
                key={`income-line-${chartKey}`}
                d={chart.incomePath}
                fill="none"
                stroke="#10b981"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, ease: "easeOut" }}
              />
              <motion.path
                key={`expense-line-${chartKey}`}
                d={chart.expensePath}
                fill="none"
                stroke="#f43f5e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.1, ease: "easeOut", delay: 0.12 }}
              />

              {items.map((item, index) => {
                const incomePoint = chart.incomePoints[index];
                const expensePoint = chart.expensePoints[index];
                const isHovered = hoveredIndex === index;
                const delay = 0.15 + index * 0.04;

                return (
                  <g key={item.monthKey}>
                    <line
                      x1={incomePoint.x}
                      y1={PADDING_TOP}
                      x2={incomePoint.x}
                      y2={PADDING_TOP + chart.innerHeight}
                      stroke={isHovered ? "#52525b" : "transparent"}
                    />

                    <motion.circle
                      cx={incomePoint.x}
                      cy={incomePoint.y}
                      r={isHovered ? 6 : 4.5}
                      fill="#10b981"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20, delay }}
                      style={{ transformOrigin: `${incomePoint.x}px ${incomePoint.y}px` }}
                    />
                    <motion.circle
                      cx={expensePoint.x}
                      cy={expensePoint.y}
                      r={isHovered ? 6 : 4.5}
                      fill="#f43f5e"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 20, delay: delay + 0.05 }}
                      style={{ transformOrigin: `${expensePoint.x}px ${expensePoint.y}px` }}
                    />

                    <rect
                      x={incomePoint.x - 18}
                      y={PADDING_TOP}
                      width="36"
                      height={chart.innerHeight}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIndex(index)}
                      onMouseLeave={() => setHoveredIndex((current) => (current === index ? null : current))}
                    />

                    <text
                      x={incomePoint.x}
                      y={SVG_HEIGHT - 10}
                      textAnchor="middle"
                      className="fill-zinc-400 text-[11px]"
                    >
                      {item.monthLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            <AnimatePresence>
              {hoveredItem ? (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="pointer-events-none absolute right-4 top-4 w-56 rounded-2xl border border-zinc-700 bg-zinc-900/95 p-4 shadow-xl backdrop-blur"
                >
                  <p className="text-sm font-semibold text-zinc-100">{hoveredItem.monthLabel}</p>
                  <div className="mt-3 space-y-2 text-sm text-zinc-400">
                    <p>
                      Entradas:{" "}
                      <span className="font-medium text-emerald-300">
                        {formatCurrency(hoveredItem.income)}
                      </span>
                    </p>
                    <p>
                      Saídas:{" "}
                      <span className="font-medium text-rose-300">
                        {formatCurrency(hoveredItem.expense)}
                      </span>
                    </p>
                    <p>
                      Saldo:{" "}
                      <span className="font-medium text-zinc-100">
                        {formatCurrency(hoveredItem.balance)}
                      </span>
                    </p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </SectionCard>
  );
}
