"use client";

import { EntryType, SettlementStatus } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import {
  IncomingStatusIcon,
  MarkAsPaidIcon,
  PaidStatusIcon,
  PendingStatusIcon,
  SavedStatusIcon,
  rowActionClass,
} from "@/components/ui/row-action-icons";
import { markFinancialEntryAsPaidAction } from "@/features/lancamentos/actions/mark-financial-entry-as-paid";

type EntryStatusCellProps = {
  entryId: string;
  type: EntryType;
  settlementStatus: SettlementStatus;
};

type StatusPresentation = {
  label: string;
  icon: "incoming" | "saved" | "paid" | "pending";
  tone: "emerald" | "sky" | "amber";
};

function getStatusPresentation(
  type: EntryType,
  settlementStatus: SettlementStatus,
): StatusPresentation {
  if (type === EntryType.INCOME) {
    return { label: "Recebido", icon: "incoming", tone: "emerald" };
  }

  if (type === EntryType.SAVED) {
    return { label: "Guardado", icon: "saved", tone: "sky" };
  }

  if (settlementStatus === SettlementStatus.SETTLED) {
    return { label: "Pago", icon: "paid", tone: "emerald" };
  }

  return { label: "Pendente", icon: "pending", tone: "amber" };
}

function StatusIcon({ icon }: { icon: StatusPresentation["icon"] }) {
  if (icon === "incoming") return <IncomingStatusIcon />;
  if (icon === "saved") return <SavedStatusIcon />;
  if (icon === "paid") return <PaidStatusIcon />;
  return <PendingStatusIcon />;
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
    <div className="space-y-1">
      <div className="flex flex-nowrap items-center gap-1.5">
        <span
          title={status.label}
          aria-label={`Status: ${status.label}`}
          className={rowActionClass(status.tone, "sm")}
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
            className={rowActionClass("emerald", "sm")}
          >
            <MarkAsPaidIcon />
          </button>
        ) : null}
      </div>

      {feedback ? <p className="max-w-[220px] text-xs text-zinc-400">{feedback}</p> : null}
    </div>
  );
}
