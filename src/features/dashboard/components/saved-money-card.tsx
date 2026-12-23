import { DashboardSavedEntry } from "@/features/dashboard/types/dashboard.types";
import { formatCurrency } from "@/lib/utils/currency";

type SavedMoneyCardProps = {
  totalSaved: number;
  items: DashboardSavedEntry[];
};

export function SavedMoneyCard({ totalSaved, items }: SavedMoneyCardProps) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-500/40 to-transparent"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300">
            Reserva
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-zinc-100">Dinheiro guardado</p>
          <p className="mt-1 text-sm text-zinc-400">
            Valores separados para reserva, poupança ou investimento.
          </p>
        </div>
        <p className="shrink-0 text-lg font-semibold tabular-nums text-sky-300">
          {formatCurrency(totalSaved)}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950/40 px-4 py-5 text-sm text-zinc-400">
            Nenhum valor guardado neste mês.
          </div>
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-zinc-800/80 bg-zinc-950/40 px-4 py-3 transition-colors hover:border-sky-500/30"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-zinc-100">{item.description}</p>
                  <div className="mt-1 space-y-1 text-xs text-zinc-400">
                    <p>
                      {item.personName} • {item.accountName}
                    </p>
                    <p>
                      {item.destinationName ?? "Sem destino"} • {item.eventDateLabel}
                    </p>
                  </div>
                </div>
                <p className="shrink-0 text-base font-semibold tabular-nums text-sky-300">
                  {formatCurrency(item.amount)}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
