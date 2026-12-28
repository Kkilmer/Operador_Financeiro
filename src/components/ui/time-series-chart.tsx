"use client";

import { motion } from "motion/react";
import { ReactNode, useId, useMemo, useState } from "react";

import { SectionCard } from "@/components/ui/section-card";
import { formatCurrency } from "@/lib/utils/currency";

const SVG_WIDTH = 800;
const SVG_HEIGHT = 220;
const PAD_LEFT = 58;
const PAD_RIGHT = 25;
const PAD_TOP = 22;
const PAD_BOTTOM = 36;
const CHART_W = SVG_WIDTH - PAD_LEFT - PAD_RIGHT;
const CHART_H = SVG_HEIGHT - PAD_TOP - PAD_BOTTOM;
const BASELINE_Y = PAD_TOP + CHART_H;

const compactCurrencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  notation: "compact",
  maximumFractionDigits: 1,
});

const compactNumberFormatter = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export type TimeSeriesPoint = {
  key: string;
  label: string;
  values: Record<string, number>;
};

export type TimeSeriesSeries = {
  key: string;
  label: string;
  color: string;
};

export type TimeSeriesStat = {
  label: string;
  value: string;
};

type TimeSeriesChartProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  points: TimeSeriesPoint[];
  series: TimeSeriesSeries[];
  stats: TimeSeriesStat[];
  formatAxisValue?: (value: number) => string;
  formatPointValue?: (value: number) => string;
  formatTooltipValue?: (value: number) => string;
  emptyMessage?: string;
};

type Coordinate = {
  x: number;
  y: number;
  value: number;
};

type SeriesGeometry = {
  linePath: string;
  areaPath: string;
  coords: Coordinate[];
};

export function buildMonotoneLinePath(coords: Coordinate[], topY: number, bottomY: number) {
  const n = coords.length;
  if (n === 0) return "";
  if (n === 1) return `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;

  const deltas: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = coords[i + 1].x - coords[i].x;
    const dy = coords[i + 1].y - coords[i].y;
    deltas.push(dx === 0 ? 0 : dy / dx);
  }

  const slopes = new Array<number>(n).fill(0);
  slopes[0] = deltas[0];
  slopes[n - 1] = deltas[n - 2];
  for (let i = 1; i < n - 1; i++) {
    const prev = deltas[i - 1];
    const next = deltas[i];
    slopes[i] = prev * next <= 0 ? 0 : (prev + next) / 2;
  }
  for (let i = 0; i < n; i++) {
    if (coords[i].value === 0) slopes[i] = 0;
  }
  for (let i = 0; i < n - 1; i++) {
    const delta = deltas[i];
    if (delta === 0) {
      slopes[i] = 0;
      slopes[i + 1] = 0;
      continue;
    }
    const alpha = slopes[i] / delta;
    const beta = slopes[i + 1] / delta;
    if (alpha < 0) slopes[i] = 0;
    if (beta < 0) slopes[i + 1] = 0;
    const dist = alpha * alpha + beta * beta;
    if (dist > 9) {
      const tau = 3 / Math.sqrt(dist);
      slopes[i] = tau * alpha * delta;
      slopes[i + 1] = tau * beta * delta;
    }
  }

  let path = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const p1 = coords[i];
    const p2 = coords[i + 1];
    if (p1.value === 0 && p2.value === 0) {
      path += ` L ${p2.x.toFixed(1)} ${bottomY.toFixed(1)}`;
      continue;
    }
    const dx = p2.x - p1.x;
    const cp1x = p1.x + dx / 3;
    const cp1y = Math.min(bottomY, Math.max(topY, p1.y + slopes[i] * (dx / 3)));
    const cp2x = p2.x - dx / 3;
    const cp2y = Math.min(bottomY, Math.max(topY, p2.y - slopes[i + 1] * (dx / 3)));
    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

function shouldShowXLabel(index: number, total: number) {
  if (total <= 12) return true;
  if (total <= 30) return index % 4 === 0 || index === total - 1;
  if (total <= 60) return index % 8 === 0 || index === total - 1;
  return index % 15 === 0 || index === total - 1;
}

export function KonnixTimeSeriesChart({
  title,
  description,
  action,
  points,
  series,
  stats,
  formatAxisValue = (value) => compactCurrencyFormatter.format(value),
  formatPointValue = (value) => compactNumberFormatter.format(value),
  formatTooltipValue = formatCurrency,
  emptyMessage = "Nenhum dado registrado para o período.",
}: TimeSeriesChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const rawId = useId();
  const gradientPrefix = `ts-gradient-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const chart = useMemo(() => {
    const allValues = points.flatMap((point) =>
      series.map((item) => Number(point.values[item.key] ?? 0)),
    );
    const maximum = Math.max(1, ...allValues);
    const minimum = Math.min(0, ...allValues);
    const span = maximum - minimum || 1;
    const yOf = (value: number) => PAD_TOP + CHART_H - ((value - minimum) / span) * CHART_H;
    const baseY = Math.min(BASELINE_Y, Math.max(PAD_TOP, yOf(0)));

    const geometry: Record<string, SeriesGeometry> = {};
    for (const item of series) {
      const coords = points.map((point, index) => ({
        x: PAD_LEFT + (points.length <= 1 ? CHART_W / 2 : (index / (points.length - 1)) * CHART_W),
        y: yOf(Number(point.values[item.key] ?? 0)),
        value: Number(point.values[item.key] ?? 0),
      }));
      const linePath = buildMonotoneLinePath(coords, PAD_TOP, BASELINE_Y);
      const first = coords[0];
      const last = coords[coords.length - 1];
      const areaPath =
        coords.length >= 2 && linePath && first && last
          ? `${linePath} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${first.x.toFixed(1)} ${baseY.toFixed(1)} Z`
          : "";
      geometry[item.key] = { linePath, areaPath, coords };
    }

    const midpoint = Math.round((maximum + minimum) / 2);
    const yTicks = [
      { value: maximum, y: yOf(maximum) },
      { value: midpoint, y: yOf(midpoint) },
      { value: minimum, y: yOf(minimum) },
    ];

    return { geometry, yTicks, baseY };
  }, [points, series]);

  const baseR = points.length <= 15 ? 4.5 : points.length <= 35 ? 3.5 : 2.5;
  const showAllValueLabels = points.length <= 12;
  const activeLabelIndices = showAllValueLabels
    ? points.map((_, index) => index)
    : hoveredIndex !== null
      ? [hoveredIndex]
      : [];

  const labelLayouts = useMemo(() => {
    return activeLabelIndices.map((index) => {
      const labels = series
        .map((item, seriesIndex) => {
          const coord = chart.geometry[item.key]?.coords[index];
          if (!coord) return null;
          return {
            key: item.key,
            color: item.color,
            value: coord.value,
            x: coord.x,
            y: coord.y - baseR - 9,
            order: seriesIndex,
          };
        })
        .filter((label): label is NonNullable<typeof label> => label !== null)
        .sort((a, b) => a.y - b.y || a.order - b.order);

      for (let i = 1; i < labels.length; i++) {
        if (labels[i].y - labels[i - 1].y < 11) {
          labels[i].y = labels[i - 1].y + 11;
        }
      }
      return { index, labels };
    });
  }, [activeLabelIndices, baseR, chart.geometry, series]);

  const hoveredPoint = hoveredIndex !== null ? points[hoveredIndex] : null;
  const firstCoords = series[0] ? chart.geometry[series[0].key]?.coords : undefined;
  const hoveredX = hoveredIndex !== null ? firstCoords?.[hoveredIndex]?.x : undefined;
  const hoveredTopY =
    hoveredIndex !== null
      ? Math.min(
          ...series.map((item) => chart.geometry[item.key]?.coords[hoveredIndex]?.y ?? BASELINE_Y),
        )
      : BASELINE_Y;

  const tooltipWidth = 168;
  const tooltipHeight = 26 + series.length * 16;
  const tooltipX =
    hoveredX !== undefined
      ? Math.min(
          Math.max(hoveredX, PAD_LEFT + tooltipWidth / 2 - 8),
          PAD_LEFT + CHART_W - tooltipWidth / 2 + 8,
        )
      : PAD_LEFT;
  const tooltipY = Math.max(hoveredTopY - tooltipHeight - 16, PAD_TOP + 2);
  const chartSignature = points
    .map((point) => `${point.key}:${series.map((item) => point.values[item.key] ?? 0).join(",")}`)
    .join("|");
  const sliceWidth = CHART_W / Math.max(1, points.length);

  return (
    <SectionCard title={title} description={description} action={action}>
      <div className="timeseries-summary-grid">
        {stats.map((stat) => (
          <div key={stat.label} className="timeseries-stat-chip">
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ))}
      </div>

      <div className="timeseries-svg-container">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="timeseries-svg"
          role="img"
          aria-label={title}
          onMouseLeave={() => setHoveredIndex(null)}
          onMouseMove={(event) => {
            if (points.length === 0) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const ratioX = (event.clientX - rect.left) / rect.width;
            const svgX = ratioX * SVG_WIDTH;
            const rawIndex =
              points.length === 1
                ? 0
                : Math.round(((svgX - PAD_LEFT) / CHART_W) * (points.length - 1));
            const nextIndex = Math.max(0, Math.min(points.length - 1, rawIndex));
            if (nextIndex !== hoveredIndex) setHoveredIndex(nextIndex);
          }}
        >
          <defs>
            {series.map((item, index) => (
              <linearGradient
                key={item.key}
                id={`${gradientPrefix}-${index}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={item.color}
                  stopOpacity={index === 0 ? "0.4" : "0.18"}
                />
                <stop
                  offset="85%"
                  stopColor={item.color}
                  stopOpacity={index === 0 ? "0.05" : "0.03"}
                />
                <stop offset="100%" stopColor={item.color} stopOpacity="0.0" />
              </linearGradient>
            ))}
          </defs>

          {chart.yTicks.map((tick) => (
            <g key={tick.y}>
              <line
                x1={PAD_LEFT}
                y1={tick.y}
                x2={PAD_LEFT + CHART_W}
                y2={tick.y}
                stroke="var(--ts-grid)"
                strokeDasharray={tick.value === chart.yTicks[2]?.value ? "none" : "3 3"}
                strokeWidth="1"
                opacity="0.65"
              />
              <text
                x={PAD_LEFT - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="timeseries-axis-label"
              >
                {formatAxisValue(tick.value)}
              </text>
            </g>
          ))}

          {series.map((item, index) => {
            const geometry = chart.geometry[item.key];
            return (
              <motion.path
                key={`${chartSignature}-area-${item.key}`}
                d={geometry?.areaPath ?? ""}
                fill={`url(#${gradientPrefix}-${index})`}
                className="timeseries-area"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.85 }}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.08 }}
              />
            );
          })}

          {series.map((item, index) => {
            const geometry = chart.geometry[item.key];
            return (
              <motion.path
                key={`${chartSignature}-line-${item.key}`}
                d={geometry?.linePath ?? ""}
                fill="none"
                className="timeseries-line"
                style={{
                  stroke: item.color,
                  filter: `drop-shadow(0 2px 4px ${item.color}59)`,
                }}
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1, ease: "easeOut", delay: index * 0.1 }}
              />
            );
          })}

          {series.map((item) =>
            chart.geometry[item.key]?.coords.map((coord, index) => {
              const isHovered = hoveredIndex === index;
              return (
                <g key={`${item.key}-dot-${points[index]?.key ?? index}`}>
                  {isHovered ? (
                    <circle
                      cx={coord.x}
                      cy={coord.y}
                      r={baseR + 5}
                      fill={item.color}
                      opacity="0.25"
                    />
                  ) : null}
                  <motion.circle
                    cx={coord.x}
                    cy={coord.y}
                    r={isHovered ? baseR + 2 : baseR}
                    fill="var(--ts-tooltip-bg)"
                    stroke={item.color}
                    strokeWidth={isHovered ? 2.5 : 2}
                    className="timeseries-dot"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 20,
                      delay: 0.15 + index * 0.03,
                    }}
                    style={{ transformOrigin: `${coord.x}px ${coord.y}px` }}
                  />
                </g>
              );
            }),
          )}

          {labelLayouts.map(({ index, labels }) =>
            labels.map((label) => (
              <text
                key={`${label.key}-value-${points[index]?.key ?? index}`}
                x={label.x}
                y={label.y}
                textAnchor="middle"
                className="timeseries-value-label"
                style={{ fill: label.color }}
              >
                {formatPointValue(label.value)}
              </text>
            )),
          )}

          {points.map((point, index) => {
            const coord = chart.geometry[series[0]?.key ?? ""]?.coords[index];
            if (!coord || !shouldShowXLabel(index, points.length)) return null;
            return (
              <text
                key={`x-label-${point.key}`}
                x={coord.x}
                y={PAD_TOP + CHART_H + 18}
                textAnchor="middle"
                className="timeseries-axis-label"
              >
                {point.label}
              </text>
            );
          })}

          {hoveredPoint && hoveredX !== undefined && series[0] ? (
            <g pointerEvents="none">
              <line
                x1={hoveredX}
                y1={PAD_TOP}
                x2={hoveredX}
                y2={BASELINE_Y}
                stroke={series[0].color}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              <g transform={`translate(${tooltipX}, ${tooltipY})`}>
                <rect
                  x={-tooltipWidth / 2}
                  y="0"
                  width={tooltipWidth}
                  height={tooltipHeight}
                  rx="6"
                  className="timeseries-tooltip-box"
                  style={{ stroke: series[0].color }}
                />
                <text
                  x="0"
                  y="15"
                  textAnchor="middle"
                  className="timeseries-tooltip-title"
                >
                  {hoveredPoint.label}
                </text>
                {series.map((item, index) => (
                  <g key={`tooltip-${item.key}`}>
                    <text
                      x={-tooltipWidth / 2 + 10}
                      y={31 + index * 16}
                      className="timeseries-tooltip-title"
                    >
                      {item.label}
                    </text>
                    <text
                      x={tooltipWidth / 2 - 10}
                      y={31 + index * 16}
                      textAnchor="end"
                      className="timeseries-tooltip-val"
                      style={{ fill: item.color }}
                    >
                      {formatTooltipValue(Number(hoveredPoint.values[item.key] ?? 0))}
                    </text>
                  </g>
                ))}
              </g>
            </g>
          ) : null}

          {points.map((point, index) => (
            <rect
              key={`hit-${point.key}`}
              x={PAD_LEFT + index * sliceWidth}
              y={PAD_TOP}
              width={sliceWidth}
              height={CHART_H}
              fill="transparent"
              style={{ cursor: "pointer" }}
              onMouseEnter={() => setHoveredIndex(index)}
            />
          ))}
        </svg>
        {points.length === 0 ? (
          <div className="py-8 text-center text-sm text-zinc-400">{emptyMessage}</div>
        ) : null}
      </div>

      <div className="timeseries-legend">
        {series.map((item) => (
          <span key={item.key}>
            <i style={{ background: item.color }} />
            {item.label}
          </span>
        ))}
      </div>
    </SectionCard>
  );
}
