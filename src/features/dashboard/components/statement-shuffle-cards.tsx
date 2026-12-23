"use client";

import { motion, type PanInfo } from "motion/react";
import { useEffect, useRef, useState } from "react";

/* no dot-expand button */
import { formatCurrency } from "@/lib/utils/currency";
import { cn } from "@/lib/utils/cn";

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

type ShufflePosition = "front" | "middle" | "back";

type StatementShuffleCardsProps = {
  cards: StatementShuffleCardData[];
};

const POSITION_STYLES: Record<
  ShufflePosition,
  { rotate: string; x: string; zIndex: number }
> = {
  front: { rotate: "-6deg", x: "0%", zIndex: 2 },
  middle: { rotate: "0deg", x: "33%", zIndex: 1 },
  back: { rotate: "6deg", x: "66%", zIndex: 0 },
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
  const [order, setOrder] = useState<string[]>(() => cards.map((card) => card.id));
  const dragStartX = useRef(0);

  useEffect(() => {
    setOrder(cards.map((card) => card.id));
  }, [cards]);

  const handleShuffle = () => {
    setOrder((current) => {
      if (current.length < 2) {
        return current;
      }
      const next = [...current];
      next.unshift(next.pop() as string);
      return next;
    });
  };

  const handleDragStart = (event: MouseEvent | TouchEvent | PointerEvent) => {
    dragStartX.current = "clientX" in event ? event.clientX : 0;
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const draggedDistance =
      dragStartX.current > 0 && "clientX" in event
        ? Math.abs(dragStartX.current - event.clientX)
        : Math.abs(info.offset.x);

    if (draggedDistance > 120) {
      handleShuffle();
    }
    dragStartX.current = 0;
  };

  if (cards.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white px-4 py-6 text-center text-sm text-slate-500">
        Nenhum cartão com fatura prevista para este mês.
      </div>
    );
  }

  const visibleCards = cards
    .map((card) => ({ card, index: order.indexOf(card.id) }))
    .filter((entry) => entry.index >= 0 && entry.index < 3)
    .sort((a, b) => b.index - a.index);

  return (
    <div className="flex flex-col items-center">
      <div className="flex w-full justify-center overflow-hidden rounded-2xl bg-slate-900 px-4 py-8 text-slate-50">
        <div className="relative -ml-20 h-[410px] w-[320px] sm:-ml-28 sm:h-[440px] sm:w-[350px]">
          {visibleCards.map(({ card, index }) => {
            const position: ShufflePosition = index === 0 ? "front" : index === 1 ? "middle" : "back";
            const style = POSITION_STYLES[position];
            const isFront = position === "front";

            return (
              <motion.div
                key={card.id}
                data-outline-card={isFront ? "true" : undefined}
                animate={{ rotate: style.rotate, x: style.x }}
                transition={{ duration: 0.35 }}
                style={{ zIndex: style.zIndex }}
                drag={isFront}
                dragListener={isFront}
                dragElastic={0.35}
                dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                onClick={isFront ? handleShuffle : undefined}
                role={isFront ? "button" : undefined}
                tabIndex={isFront ? 0 : undefined}
                onKeyDown={
                  isFront
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          handleShuffle();
                        }
                      }
                    : undefined
                }
                aria-label={isFront ? `Fatura de ${card.cardName}. Arraste ou pressione para trocar de cartão` : undefined}
                className={cn(
                  "absolute left-0 top-0 flex h-[410px] w-[320px] select-none flex-col justify-between rounded-2xl border-2 border-slate-700 bg-slate-800/40 p-6 shadow-xl backdrop-blur-md sm:h-[440px] sm:w-[350px]",
                  isFront && "cursor-grab active:cursor-grabbing hover:border-indigo-400/70",
                )}
              >
                <div>
                  <div className="flex items-center justify-between text-indigo-300">
                    <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em]">
                      <CreditCardIcon />
                      Extrato do cartão
                    </span>
                    <span className="rounded-full border border-slate-600 px-2.5 py-0.5 text-[11px] text-slate-300">
                      {index + 1}/{Math.min(cards.length, 3)}
                    </span>
                  </div>

                  <p className="mt-5 text-lg font-semibold text-white">{card.cardName}</p>
                  <p className="mt-1 text-xs text-slate-400">Vence: {card.dueDateLabel}</p>
                  <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
                    {formatCurrency(card.amount)}
                  </p>
                </div>

                <div className="space-y-2">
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
                  <p className="pt-1 text-center text-[11px] text-slate-400">
                    Arraste para o lado ou toque para embaralhar
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {cards.length > 1 ? (
        <div className="mt-4 flex items-center gap-3">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            Trocar cartão
          </button>
        </div>
      ) : null}
    </div>
  );
}
