"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { removeFinancialEntryAction } from "@/features/lancamentos/actions/remove-financial-entry";
import { CreateFinancialEntryActionState } from "@/features/lancamentos/types/financial-entry-form.types";
import { cn } from "@/lib/utils/cn";

type FinancialEntryRemoveButtonProps = {
  entryId: string;
  isInstallment: boolean;
};

const initialState: CreateFinancialEntryActionState = {
  success: false,
};

function RemoveIcon() {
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
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  );
}

function RemoveButtonLabel() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      title="Remover"
      aria-label="Remover lançamento"
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/60 text-rose-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-not-allowed disabled:opacity-60",
        pending && "animate-pulse",
      )}
    >
      <RemoveIcon />
    </button>
  );
}

export function FinancialEntryRemoveButton({
  entryId,
  isInstallment,
}: FinancialEntryRemoveButtonProps) {
  const [state, formAction] = useActionState(removeFinancialEntryAction, initialState);

  return (
    <form
      action={formAction}
      className="contents"
      onSubmit={(event) => {
        const confirmed = window.confirm(
          isInstallment
            ? "Essa ação ocultará apenas esta parcela e manterá o histórico da compra parcelada. Deseja continuar?"
            : "Esse lançamento será ocultado da listagem, do dashboard e das parcelas, mas continuará preservado no histórico interno. Deseja continuar?",
        );

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={entryId} />
      <RemoveButtonLabel />
      {state.message ? <p className="w-full text-xs text-rose-300">{state.message}</p> : null}
    </form>
  );
}
