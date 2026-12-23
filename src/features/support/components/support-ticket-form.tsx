"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ChipTabs } from "@/components/ui/chip-tabs";
import {
  createSupportTicketAction,
  SupportTicketFormState,
} from "@/features/support/actions/create-support-ticket";
import { supportTicketTypeOptions } from "@/features/support/constants";
import { SubmitButton } from "@/features/lancamentos/components/submit-button";

const initialState: SupportTicketFormState = {
  success: false,
};

type TicketType = (typeof supportTicketTypeOptions)[number]["value"];

export function SupportTicketForm() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(createSupportTicketAction, initialState);
  const [type, setType] = useState<TicketType>(supportTicketTypeOptions[0].value);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setType(supportTicketTypeOptions[0].value);
      router.refresh();
    }
  }, [router, state.success]);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="relative space-y-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-300">
          Atendimento
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-zinc-100">Nova solicitação</h2>
        <p className="text-sm text-zinc-400">
          Envie uma melhoria, um bug ou uma mensagem direta para o administrador.
        </p>
      </div>

      <form ref={formRef} action={formAction} className="relative mt-6 space-y-5">
        <div className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">Tipo</span>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-1.5">
            <ChipTabs
              name="type"
              aria-label="Tipo de solicitação"
              options={supportTicketTypeOptions}
              value={type}
              onChange={setType}
              className="gap-1"
            />
          </div>
        </div>

        <label className="block space-y-2">
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
            Descrição
          </span>
          <textarea
            name="description"
            rows={5}
            required
            className="w-full resize-y rounded-2xl border border-zinc-800 bg-zinc-950/60 px-4 py-3 text-sm leading-6 text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
            placeholder="Conte o que aconteceu ou o que você gostaria de melhorar."
          />
        </label>

        {state.message ? (
          <div
            role="status"
            className={`rounded-2xl px-4 py-3 text-sm ${
              state.success
                ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border border-rose-500/30 bg-rose-500/10 text-rose-300"
            }`}
          >
            {state.message}
          </div>
        ) : null}

        <div className="flex justify-end pt-1">
          <SubmitButton
            label="Enviar solicitação"
            pendingLabel="Enviando..."
            className="w-full justify-center md:w-auto"
          />
        </div>
      </form>
    </section>
  );
}
