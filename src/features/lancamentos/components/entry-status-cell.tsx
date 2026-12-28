"use client";

import { EntryType, SettlementStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { markFinancialEntryAsPaidAction } from "@/features/lancamentos/actions/mark-financial-entry-as-paid";
import { cn } from "@/lib/utils/cn";

type EntryStatusCellProps = {
  entryId: string;
  type: EntryType;
  settlementStatus: SettlementStatus;
};

type StatusPresentation = {
  label: string;
  icon: "incoming" | "saved" | "paid" | "pending";
  className: string;
};

function getStatusPresentation(type: EntryType, settlementStatus: SettlementStatus): StatusPresentation {
  if (type === EntryType.INCOME) {
    return {
      label: "Recebido",
      icon: "incoming",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    };
  }

  if (type === EntryType.SAVED) {
    return {
      label: "Guardado",
      icon: "saved",
      className: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    };
  }

  if (settlementStatus === SettlementStatus.SETTLED) {
    return {
      label: "Pago",
      icon: "paid",
      className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    };
  }

  return {
    label: "Pendente",
    icon: "pending",
    className: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  };
}

function StatusIcon({ icon }: { icon: StatusPresentation["icon"] }) {
  const shared = {
    stroke: "currentColor",
    fill: "none",
    strokeWidth: "2",
    viewBox: "0 0 24 24",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "size-4",
  };

  if (icon === "incoming") {
    return (
      <svg {...shared}>
        <polyline points="7 7 12 12 17 7" />
        <line x1="12" y1="12" x2="12" y2="19" />
      </svg>
    );
  }

  if (icon === "saved") {
    return (
      <svg {...shared}>
        <rect x="3" y="4" width="18" height="4" rx="1" />
        <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" />
        <line x1="10" y1="12" x2="14" y2="12" />
      </svg>
    );
  }

  if (icon === "paid") {
    return (
      <svg {...shared}>
        <polyline points="20 6 9 17 4 12" />
      </svg>
    );
  }

  return (
    <svg {...shared}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15 14" />
    </svg>
  );
}

function MarkAsPaidIcon() {
  return (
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
      <circle cx="12" cy="12" r="9" />
      <polyline points="8.5 12.5 11 15 16 9.5" />
    </svg>
  );
}

export function EntryStatusCell({
  entryId,
  type,
  settlementStatus,
}: EntryStatusCellProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const status = getStatusPresentation(type, settlementStatus);
  const canMarkAsPaid =
    type === EntryType.EXPENSE && settlementStatus === SettlementStatus.PENDING;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        title={status.label}
        aria-label={`Status: ${status.label}`}
        className={cn(
          "inline-flex size-8 items-center justify-center rounded-full border",
          status.className,
        )}
      >
        <StatusIcon icon={status.icon} />
      </span>

      {canMarkAsPaid ? (
        <button
          type="button"
          disabled={pending}
          title="Marcar como pago"
          aria-label="Marcar como pago"
          onClick={() =>
            startTransition(async () => {
              const result = await markFinancialEntryAsPaidAction(entryId);
              setFeedback(result.message);

              if (result.success) {
                router.refresh();
              }
            })
          }
          className="inline-flex size-8 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 transition hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <MarkAsPaidIcon />
        </button>
      ) : null}

      {feedback ? (
        <p className="w-full max-w-[220px] text-xs text-zinc-400">{feedback}</p>
      ) : null}
    </div>
  );
}
