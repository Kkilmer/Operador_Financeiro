"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils/cn";

const MONTHS = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

type FlipState = {
  fromDay: string;
  toDay: string;
  year: number;
  key: number;
};

function formatOrdinal(day: number) {
  return String(day);
}

function ArrowLeft() {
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
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

function ArrowRight() {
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
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

const TOP_CLIP = "polygon(0 0, 100% 0, 100% 50%, 0 50%)";
const BOTTOM_CLIP = "polygon(0 50%, 100% 50%, 100% 100%, 0 100%)";

function FlipHalf({
  day,
  year,
  clip,
  className,
  animate,
}: {
  day: string;
  year?: number;
  clip: string;
  className?: string;
  animate?: { initial: Record<string, number>; target: Record<string, number>; delay?: number };
}) {
  const face = (
    <div
      className={cn(
        "relative grid h-full w-full place-content-center rounded-lg bg-ink-950 text-5xl font-semibold tracking-tight text-white",
        className,
      )}
    >
      <span>{day}</span>
      {year ? (
        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-xs font-medium text-indigo-300">
          {year}
        </span>
      ) : null}
    </div>
  );

  const style = {
    clipPath: clip,
    backfaceVisibility: "hidden" as const,
  };

  if (animate) {
    return (
      <motion.div
        initial={animate.initial}
        animate={animate.target}
        transition={{ duration: 0.3, delay: animate.delay ?? 0, ease: "easeInOut" }}
        style={style}
        className="absolute inset-0"
      >
        {face}
      </motion.div>
    );
  }

  return (
    <div aria-hidden="true" style={style} className="absolute inset-0">
      {face}
    </div>
  );
}

export function FlipCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [visibleMonth, setVisibleMonth] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) {
        clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  const dayLabel = formatOrdinal(selectedDate.getDate());
  const monthLabel = MONTHS[selectedDate.getMonth()];
  const yearLabel = selectedDate.getFullYear();

  function selectDate(day: number, month: Date = visibleMonth) {
    const nextDate = new Date(month.getFullYear(), month.getMonth(), day);
    const nextDayLabel = formatOrdinal(nextDate.getDate());

    if (
      nextDate.getFullYear() === selectedDate.getFullYear() &&
      nextDate.getMonth() === selectedDate.getMonth() &&
      nextDate.getDate() === selectedDate.getDate()
    ) {
      setIsCalendarOpen(false);
      return;
    }

    setFlip({
      fromDay: dayLabel,
      toDay: nextDayLabel,
      year: nextDate.getFullYear(),
      key: Date.now(),
    });
    setSelectedDate(nextDate);
    setIsCalendarOpen(false);

    if (flipTimerRef.current) {
      clearTimeout(flipTimerRef.current);
    }
    flipTimerRef.current = setTimeout(() => setFlip(null), 700);
  }

  const firstWeekday = visibleMonth.getDay();
  const daysInMonth = new Date(
    visibleMonth.getFullYear(),
    visibleMonth.getMonth() + 1,
    0,
  ).getDate();

  return (
    <aside
      aria-label="Calendário"
      className="fixed bottom-4 right-4 z-40 flex flex-col items-center text-indigo-950 md:bottom-6 md:right-6"
    >
      <div className="w-fit overflow-hidden rounded-xl border-2 border-indigo-500 bg-indigo-500 shadow-2xl shadow-black/50">
        <div className="flex items-center justify-between gap-4 px-2.5 py-1">
          <span className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-white">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label={isCalendarOpen ? "Fechar calendário" : "Abrir calendário"}
            onClick={() => setIsCalendarOpen((open) => !open)}
            className="text-white transition-colors hover:text-indigo-200"
          >
            <ArrowLeft />
          </button>
        </div>

        <div
          className="relative z-0 h-32 w-48 shrink-0"
          style={{ perspective: "600px" }}
          aria-live="polite"
        >
          {flip ? (
            <>
              <FlipHalf day={flip.toDay} clip={TOP_CLIP} />
              <FlipHalf day={flip.fromDay} year={flip.year} clip={BOTTOM_CLIP} />
              <motion.div
                key={`top-${flip.key}`}
                initial={{ rotateX: 0 }}
                animate={{ rotateX: -90 }}
                transition={{ duration: 0.3, ease: "easeIn" }}
                style={{
                  clipPath: TOP_CLIP,
                  backfaceVisibility: "hidden",
                  transformOrigin: "bottom",
                  zIndex: 2,
                }}
                className="absolute inset-0"
              >
                <div className="grid h-full w-full place-content-center rounded-lg bg-ink-950 text-5xl font-semibold tracking-tight text-white">
                  {flip.fromDay}
                </div>
              </motion.div>
              <motion.div
                key={`bottom-${flip.key}`}
                initial={{ rotateX: 90 }}
                animate={{ rotateX: 0 }}
                transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }}
                style={{
                  clipPath: BOTTOM_CLIP,
                  backfaceVisibility: "hidden",
                  transformOrigin: "top",
                  zIndex: 2,
                }}
                className="absolute inset-0"
              >
                <div className="relative grid h-full w-full place-content-center rounded-lg bg-ink-950 text-5xl font-semibold tracking-tight text-white">
                  <span>{flip.toDay}</span>
                  <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 text-xs font-medium text-indigo-300">
                    {flip.year}
                  </span>
                </div>
              </motion.div>
            </>
          ) : (
            <>
              <FlipHalf day={dayLabel} clip={TOP_CLIP} />
              <FlipHalf
                day={dayLabel}
                year={yearLabel}
                clip={BOTTOM_CLIP}
                className="border-t border-zinc-700/60"
              />
            </>
          )}
        </div>
      </div>

      {isCalendarOpen ? (
        <div
          className={cn(
            "absolute bottom-full right-0 mb-3 w-fit rounded-lg border border-indigo-500 bg-ink-950 p-3 text-zinc-100 shadow-2xl shadow-black/60 md:bottom-0 md:right-full md:mb-0 md:mr-3",
          )}
        >
          <div className="mb-2 flex items-center justify-between gap-4">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={() =>
                setVisibleMonth(
                  (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
                )
              }
              className="rounded p-1 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft />
            </button>
            <span className="text-sm font-medium text-white">
              {MONTHS[visibleMonth.getMonth()]} {visibleMonth.getFullYear()}
            </span>
            <button
              type="button"
              aria-label="Próximo mês"
              onClick={() =>
                setVisibleMonth(
                  (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
                )
              }
              className="rounded p-1 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowRight />
            </button>
          </div>

          <div className="w-52">
            <div className="mb-2 flex">
              {WEEKDAYS.map((weekday) => (
                <div
                  key={weekday}
                  className="block w-[calc(100%_/_7)] text-center text-[11px] text-zinc-400"
                >
                  {weekday}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap">
              {Array.from({ length: firstWeekday }, (_, index) => (
                <span key={`blank-${index}`} className="inline-block w-[calc(100%_/_7)]" />
              ))}
              {Array.from({ length: daysInMonth }, (_, index) => {
                const day = index + 1;
                const selected =
                  selectedDate.getFullYear() === visibleMonth.getFullYear() &&
                  selectedDate.getMonth() === visibleMonth.getMonth() &&
                  selectedDate.getDate() === day;

                return (
                  <button
                    key={day}
                    type="button"
                    role="button"
                    aria-label={`${day} de ${MONTHS[visibleMonth.getMonth()]} de ${visibleMonth.getFullYear()}`}
                    aria-pressed={selected}
                    onClick={() => selectDate(day)}
                    className={cn(
                      "inline-block w-[calc(100%_/_7)] rounded py-1 text-center text-sm transition-colors",
                      selected
                        ? "bg-indigo-500 font-semibold text-white"
                        : "bg-transparent text-white hover:bg-white/10",
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const today = new Date();
                const currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                setVisibleMonth(currentMonth);
                selectDate(today.getDate(), currentMonth);
              }}
              className="mt-2 w-full rounded-full border border-zinc-700 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-indigo-500 hover:text-white"
            >
              Voltar para hoje
            </button>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
