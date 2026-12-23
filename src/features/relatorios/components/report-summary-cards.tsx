import { ReportSummary } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

type SummaryCard = {
  label: string;
  value: string;
  description: string;
  tone?: "default" | "green" | "red" | "blue";
};

function getToneClasses(tone: SummaryCard["tone"]) {
  switch (tone) {
    case "green":
      return {
        border: "border-emerald-500/25",
        glow: "from-emerald-500/30",
        label: "text-emerald-300",
        value: "text-emerald-300",
      };
    case "red":
      return {
        border: "border-rose-500/25",
        glow: "from-rose-500/30",
        label: "text-rose-300",
        value: "text-rose-300",
      };
    case "blue":
      return {
        border: "border-sky-500/25",
        glow: "from-sky-500/30",
        label: "text-sky-300",
        value: "text-sky-300",
      };
    default:
      return {
        border: "border-zinc-800",
        glow: "from-indigo-500/25",
        label: "text-zinc-400",
        value: "text-zinc-100",
      };
  }
}

export function ReportSummaryCards({ summary }: { summary: ReportSummary }) {
  const cards: SummaryCard[] = [
    {
      label: "Saldo inicial",
      value: formatCurrency(summary.initialBalance),
      description: "Saldo acumulado antes do período.",
    },
    {
      label: "Saldo final",
      value: formatCurrency(summary.finalBalance),
      description: "Saldo após o resultado líquido.",
      tone: summary.finalBalance >= 0 ? "green" : "red",
    },
    {
      label: "Entradas",
      value: formatCurrency(summary.income),
      description: "Total de entradas no período.",
      tone: "green",
    },
    {
      label: "Saídas",
      value: formatCurrency(summary.expense),
      description: "Total de saídas no período.",
      tone: "red",
    },
    {
      label: "Dinheiro guardado",
      value: formatCurrency(summary.saved),
      description: "Valores separados para reserva.",
      tone: "blue",
    },
    {
      label: "Resultado líquido",
      value: formatCurrency(summary.netResult),
      description: "Entradas menos saídas e guardado.",
      tone: summary.netResult >= 0 ? "green" : "red",
    },
    {
      label: "Parcelas",
      value: String(summary.installmentsTotal),
      description: `${summary.installmentsSettled} pagas e ${summary.installmentsPending} pendentes.`,
    },
    {
      label: "Lançamentos",
      value: String(summary.entryCount),
      description: "Quantidade de movimentações no período.",
    },
    {
      label: "Maior categoria",
      value: summary.topCategoryName ?? "Sem dados",
      description: "Categoria com maior gasto.",
    },
    {
      label: "Maior titular",
      value: summary.topPersonName ?? "Sem dados",
      description: "Pessoa com maior gasto.",
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => {
        const tone = getToneClasses(card.tone);

        return (
          <article
            key={card.label}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-zinc-900/70 p-5 shadow-panel transition-colors hover:border-indigo-400/35",
              tone.border,
            )}
          >
            <div
              aria-hidden="true"
              className={cn("pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r to-transparent", tone.glow)}
            />
            <p className={cn("text-[11px] font-semibold uppercase tracking-[0.16em]", tone.label)}>
              {card.label}
            </p>
            <p className={cn("mt-3 truncate text-2xl font-semibold tracking-tight tabular-nums", tone.value)}>
              {card.value}
            </p>
            <p className="mt-2 text-xs leading-5 text-zinc-400">{card.description}</p>
          </article>
        );
      })}
    </section>
  );
}
