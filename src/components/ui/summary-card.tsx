import { formatCurrency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

type SummaryCardProps = {
  label: string;
  value: number;
  tone?: "neutral" | "positive" | "negative";
  compact?: boolean;
};

function ToneIcon({ tone }: { tone: NonNullable<SummaryCardProps["tone"]> }) {
  const strokeWidth = 2.2;
  const shared = {
    stroke: "currentColor",
    fill: "none",
    strokeWidth,
    viewBox: "0 0 24 24",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "size-4",
  };

  if (tone === "positive") {
    return (
      <svg {...shared}>
        <line x1="12" y1="5" x2="12" y2="19" />
        <polyline points="19 12 12 19 5 12" />
      </svg>
    );
  }

  if (tone === "negative") {
    return (
      <svg {...shared}>
        <line x1="12" y1="19" x2="12" y2="5" />
        <polyline points="5 12 12 5 19 12" />
      </svg>
    );
  }

  return (
    <svg {...shared}>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

export function SummaryCard({
  label,
  value,
  tone = "neutral",
  compact = false,
}: SummaryCardProps) {
  const accent =
    tone === "positive"
      ? {
          border: "border-emerald-500/25",
          gradient: "from-emerald-500/25 to-transparent",
          iconBg: "bg-emerald-500/15 text-emerald-300",
          value: "text-emerald-400",
        }
      : tone === "negative"
        ? {
            border: "border-rose-500/25",
            gradient: "from-rose-500/25 to-transparent",
            iconBg: "bg-rose-500/15 text-rose-300",
            value: "text-rose-400",
          }
        : {
            border: "border-indigo-500/20",
            gradient: "from-indigo-500/20 to-transparent",
            iconBg: "bg-indigo-500/15 text-indigo-300",
            value: "text-white",
          };

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-ink-950 text-white transition-colors hover:border-indigo-400/40",
        accent.border,
        compact ? "p-4" : "p-5",
      )}
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r",
          accent.gradient,
        )}
      />
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-300">{label}</p>
        <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full", accent.iconBg)}>
          <ToneIcon tone={tone} />
        </span>
      </div>
      <p
        className={cn(
          "mt-4 font-semibold tracking-tight tabular-nums",
          accent.value,
          compact ? "text-xl" : "text-2xl",
        )}
      >
        {formatCurrency(value)}
      </p>
    </div>
  );
}
