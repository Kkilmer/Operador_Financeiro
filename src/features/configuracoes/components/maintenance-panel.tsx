"use client";

import { useActionState, useState } from "react";

import { ChipTabs } from "@/components/ui/chip-tabs";
import { LoadButton } from "@/components/ui/load-button";
import {
  clearFinancialEntriesAction,
  ClearEntriesActionState,
} from "@/features/configuracoes/actions/clear-financial-entries";

const initialState: ClearEntriesActionState = {
  success: false,
  message: "",
};

const scopeOptions = [
  { value: "all", label: "Todos os lançamentos" },
  { value: "pending", label: "Apenas pendentes" },
] as const;

type ClearScope = (typeof scopeOptions)[number]["value"];

export function MaintenancePanel() {
  const [scope, setScope] = useState<ClearScope>("all");
  const [confirmation, setConfirmation] = useState("");
  const [state, formAction, isPending] = useActionState(
    clearFinancialEntriesAction,
    initialState,
  );
  const canSubmit = confirmation.trim().toUpperCase() === "LIMPAR" && !isPending;

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900">Backup dos dados</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Baixe um arquivo JSON com todas as suas pessoas, contas, categorias, formas de pagamento,
          lançamentos, compras parceladas, parcelas e solicitações de suporte. Use o backup antes de
          limpar lançamentos ou trocar de dispositivo.
        </p>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Formato do arquivo
          </p>
          <p className="mt-1 text-sm text-slate-700">
            <code className="font-mono text-xs">operador-financeiro-backup-AAAA-MM-DD.json</code>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Somente os dados da sua conta são exportados. Senhas e sessões nunca entram no arquivo.
          </p>
        </div>

        <a
          href="/api/backup"
          download
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          Baixar backup (JSON)
        </a>
      </section>

      <section className="rounded-3xl border border-rose-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900">Limpar lançamentos</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Escolha o alcance da limpeza. Os lançamentos são ocultados do app, mantendo o histórico
          interno; as contas, categorias, pessoas e formas de pagamento continuam intactas. Parcelas
          abertas vinculadas são canceladas.
        </p>

        <form action={formAction} className="mt-5 space-y-4">
          <input type="hidden" name="scope" value={scope} />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
              Alcance
            </p>
            <ChipTabs
              tone="light"
              aria-label="Alcance da limpeza"
              options={scopeOptions}
              value={scope}
              onChange={setScope}
            />
          </div>

          <div>
            <label
              htmlFor="clear-confirmation"
              className="block text-sm font-medium text-slate-700"
            >
              Para confirmar, digite <span className="font-mono font-semibold">LIMPAR</span>
            </label>
            <input
              id="clear-confirmation"
              name="confirmation"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              autoComplete="off"
              placeholder="LIMPAR"
              className="mt-2 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
            />
          </div>

          <LoadButton
            type="submit"
            label="Limpar lançamentos"
            pendingLabel="Limpando lançamentos..."
            disabled={!canSubmit}
            className="bg-rose-600 hover:bg-rose-500"
          />

          {state.message ? (
            <p
              role="status"
              className={`rounded-2xl px-4 py-3 text-sm ${
                state.success
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {state.message}
            </p>
          ) : null}
        </form>
      </section>
    </div>
  );
}
