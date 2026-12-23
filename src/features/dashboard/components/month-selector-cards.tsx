import type { Route } from "next";
import Link from "next/link";

import { cn } from "@/lib/utils/cn";

const months = [
  { label: "Jan", value: "01" },
  { label: "Fev", value: "02" },
  { label: "Mar", value: "03" },
  { label: "Abr", value: "04" },
  { label: "Mai", value: "05" },
  { label: "Jun", value: "06" },
  { label: "Jul", value: "07" },
  { label: "Ago", value: "08" },
  { label: "Set", value: "09" },
  { label: "Out", value: "10" },
  { label: "Nov", value: "11" },
  { label: "Dez", value: "12" },
] as const;

type MonthSelectorCardsProps = {
  selectedMonth: string;
  selectedYear?: string;
  basePath?: "/dashboard" | "/lancamentos";
  queryParams?: Record<string, string | undefined>;
  includeYearParam?: boolean;
  helperText?: string;
  tone?: "dark" | "light";
  compact?: boolean;
};

function parseSelectedMonth(selectedMonth: string) {
  const match = /^(\d{4})-(\d{2})$/.exec(selectedMonth);

  if (!match) {
    const now = new Date();
    return {
      year: String(now.getFullYear()),
      month: String(now.getMonth() + 1).padStart(2, "0"),
    };
  }

  return {
    year: match[1],
    month: match[2],
  };
}

function buildMonthHref({
  basePath,
  month,
  year,
  queryParams,
  includeYearParam,
}: {
  basePath: string;
  month: string;
  year: string;
  queryParams: Record<string, string | undefined>;
  includeYearParam: boolean;
}): Route {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(queryParams)) {
    if (value) {
      params.set(key, value);
    }
  }

  params.set("month", month);

  if (includeYearParam) {
    params.set("year", year);
  } else {
    params.delete("year");
  }

  return `${basePath}?${params.toString()}` as Route;
}

export function MonthSelectorCards({
  selectedMonth,
  selectedYear,
  basePath = "/dashboard",
  queryParams = {},
  includeYearParam = true,
  helperText = "Toque em um mês para atualizar o resumo.",
  compact = false,
}: MonthSelectorCardsProps) {
  const parsed = parseSelectedMonth(selectedMonth);
  const year = selectedYear && /^\d{4}$/.test(selectedYear) ? selectedYear : parsed.year;
  const previousYear = String(Number(year) - 1);
  const nextYear = String(Number(year) + 1);

  return (
    <div className={cn("min-w-0", compact ? "space-y-2" : "space-y-4")}>
      {compact ? null : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
              Mês de referência
            </p>
            <p className="mt-1 text-sm text-zinc-400">{helperText}</p>
          </div>

          <div className="flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-950/60 p-1">
            <Link
              href={buildMonthHref({
                basePath,
                month: `${previousYear}-${parsed.month}`,
                year: previousYear,
                queryParams,
                includeYearParam,
              })}
              aria-label={`Ver meses de ${previousYear}`}
              className="inline-flex size-9 items-center justify-center rounded-full text-base font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              ‹
            </Link>
            <span className="min-w-14 text-center text-sm font-semibold tabular-nums text-zinc-100">
              {year}
            </span>
            <Link
              href={buildMonthHref({
                basePath,
                month: `${nextYear}-${parsed.month}`,
                year: nextYear,
                queryParams,
                includeYearParam,
              })}
              aria-label={`Ver meses de ${nextYear}`}
              className="inline-flex size-9 items-center justify-center rounded-full text-base font-medium text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              ›
            </Link>
          </div>
        </div>
      )}

      <div className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:thin]">
        <div
          className={cn(
            "flex min-w-max gap-2",
            compact ? "items-center" : "lg:min-w-0 lg:grid lg:grid-cols-12",
          )}
        >
          {compact ? (
            <div className="flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-950/60 p-1">
              <Link
                href={buildMonthHref({
                  basePath,
                  month: `${previousYear}-${parsed.month}`,
                  year: previousYear,
                  queryParams,
                  includeYearParam,
                })}
                aria-label={`Ver meses de ${previousYear}`}
                className="inline-flex size-8 items-center justify-center rounded-full text-base text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
              >
                ‹
              </Link>
              <span className="px-1.5 text-xs font-semibold tabular-nums text-zinc-400">{year}</span>
              <Link
                href={buildMonthHref({
                  basePath,
                  month: `${nextYear}-${parsed.month}`,
                  year: nextYear,
                  queryParams,
                  includeYearParam,
                })}
                aria-label={`Ver meses de ${nextYear}`}
                className="inline-flex size-8 items-center justify-center rounded-full text-base text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-100"
              >
                ›
              </Link>
            </div>
          ) : null}

          {months.map((month) => {
            const monthValue = `${year}-${month.value}`;
            const active = month.value === parsed.month && year === parsed.year;

            return (
              <Link
                key={month.value}
                href={buildMonthHref({
                  basePath,
                  month: monthValue,
                  year,
                  queryParams,
                  includeYearParam,
                })}
                aria-current={active ? "date" : undefined}
                className={cn(
                  "inline-flex items-center justify-center border font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
                  compact
                    ? "min-h-9 min-w-12 rounded-full px-3 text-xs"
                    : "min-h-12 min-w-16 rounded-2xl text-sm lg:min-w-0 lg:px-2",
                  active
                    ? "border-indigo-400/40 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-indigo-950/40"
                    : "border-zinc-800 bg-zinc-950/50 text-zinc-400 hover:border-indigo-400/40 hover:bg-zinc-800/70 hover:text-zinc-100",
                )}
              >
                {month.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
