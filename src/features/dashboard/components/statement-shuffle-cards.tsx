import { formatCurrency } from "@/lib/utils/currency";

export type StatementShuffleCardData = {
  id: string;
  cardName: string;
  dueDateLabel: string;
  amount: number;
  items: {
    id: string;
    description: string;
    amount: number;
    installmentLabel?: string | null;
  }[];
};

type StatementShuffleCardsProps = {
  cards: StatementShuffleCardData[];
};

function CreditCardIcon() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

export function StatementShuffleCards({ cards }: StatementShuffleCardsProps) {
  if (cards.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white px-4 py-6 text-center text-sm text-slate-500">
        Nenhum cartão com fatura prevista para este mês.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <article
          key={card.id}
          className="flex flex-col justify-between rounded-2xl border border-slate-700 bg-slate-800/40 p-5 text-slate-50 shadow-lg"
        >
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-indigo-300">
              <CreditCardIcon />
              Extrato do cartão
            </div>

            <p className="mt-4 text-lg font-semibold text-white">{card.cardName}</p>
            <p className="mt-1 text-xs text-slate-400">Vence: {card.dueDateLabel}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-white">
              {formatCurrency(card.amount)}
            </p>
          </div>

          <div className="mt-5 space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">
              Lançamentos da fatura
            </p>
            {card.items.length === 0 ? (
              <p className="rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs text-slate-400">
                Nenhum lançamento detalhado.
              </p>
            ) : (
              <div className="max-h-[132px] space-y-1.5 overflow-hidden">
                {card.items.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs"
                  >
                    <span className="truncate text-slate-200">{item.description}</span>
                    <span className="shrink-0 font-medium text-indigo-300">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {card.items.length > 3 ? (
              <p className="text-[11px] text-slate-400">
                +{card.items.length - 3} lançamentos nesta fatura
              </p>
            ) : null}
          </div>
        </article>
      ))}
    </div>
  );
}
