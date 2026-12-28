"use client";

import { useRouter } from "next/navigation";
import { useActionState, useRef, useState } from "react";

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

type ImportFeedback = {
  success: boolean;
  message: string;
};

export function MaintenancePanel() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scope, setScope] = useState<ClearScope>("all");
  const [confirmation, setConfirmation] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<ImportFeedback | null>(null);
  const [state, formAction, isPending] = useActionState(
    clearFinancialEntriesAction,
    initialState,
  );
  const canSubmit = confirmation.trim().toUpperCase() === "LIMPAR" && !isPending;

  async function handleImportBackup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedFile || isImporting) {
      return;
    }

    setIsImporting(true);
    setImportFeedback(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/backup/import", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        success?: boolean;
        message?: string;
        error?: string;
      };

      if (!response.ok || !payload.success) {
        setImportFeedback({
          success: false,
          message: payload.error ?? "Não foi possível importar o arquivo de backup.",
        });
        return;
      }

      setImportFeedback({
        success: true,
        message: payload.message ?? "Backup importado com sucesso.",
      });
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      router.refresh();
    } catch {
      setImportFeedback({
        success: false,
        message: "Erro de comunicação ao importar o backup. Tente novamente.",
      });
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900">Backup dos dados</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Baixe um arquivo JSON com todas as suas pessoas, contas, categorias, formas de pagamento,
          lançamentos, compras parceladas, parcelas e solicitações de suporte. Esse mesmo arquivo
          JSON pode ser reimportado abaixo para restaurar os dados da sua conta.
        </p>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
            Formato do arquivo
          </p>
          <p className="mt-1 text-sm text-slate-700">
            <code className="font-mono text-xs">operador-financeiro-backup-AAAA-MM-DD.json</code>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Somente os dados da sua conta são exportados e importados. Senhas e sessões nunca entram
            no arquivo.
          </p>
        </div>

        <a
          href="/api/backup"
          download
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full bg-brand-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          Baixar backup (JSON)
        </a>

        <form
          onSubmit={handleImportBackup}
          className="mt-6 space-y-3 border-t border-slate-200 pt-5"
        >
          <div>
            <label
              htmlFor="backup-import-file"
              className="block text-sm font-medium text-slate-700"
            >
              Importar backup (JSON)
            </label>
            <p className="mt-1 text-xs text-slate-500">
              A importação é transacional e vinculada exclusivamente ao usuário autenticado.
            </p>
            <input
              ref={fileInputRef}
              id="backup-import-file"
              type="file"
              accept="application/json,.json"
              onChange={(event) => {
                setSelectedFile(event.target.files?.[0] ?? null);
                setImportFeedback(null);
              }}
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 file:mr-3 file:rounded-full file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-800 hover:file:bg-slate-200"
            />
          </div>

          <button
            type="submit"
            disabled={!selectedFile || isImporting}
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-slate-300 bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            {isImporting ? "Importando backup..." : "Importar backup (JSON)"}
          </button>

          {importFeedback ? (
            <p
              role="status"
              className={`rounded-2xl px-4 py-3 text-sm ${
                importFeedback.success
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-700"
              }`}
            >
              {importFeedback.message}
            </p>
          ) : null}
        </form>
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
