"use client";

import { CalendarDays, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
      <polyline points="15 18 9 12 15 6" />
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
      <polyline points="9 18 15 12 9 6" />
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
}: {
  day: string;
  year?: number;
  clip: string;
  className?: string;
}) {
  const face = (
    <div
      className={cn(
        "relative grid h-full w-full place-content-center rounded-lg bg-ink-950 text-3xl font-semibold tracking-tight text-white md:text-5xl",
        className,
      )}
    >
      <span>{day}</span>
      {year !== undefined ? (
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium text-indigo-300 md:bottom-1.5 md:text-xs">
          {year}
        </span>
      ) : null}
    </div>
  );

  return (
    <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: clip }}>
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
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [flip, setFlip] = useState<FlipState | null>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) {
        clearTimeout(flipTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isWidgetOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsCalendarOpen(false);
        setIsWidgetOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (isCalendarOpen) {
          setIsCalendarOpen(false);
        } else {
          setIsWidgetOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCalendarOpen, isWidgetOpen]);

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
      ref={containerRef}
      aria-label="Calendário"
      className="fixed bottom-4 right-0 z-40 flex flex-col items-end md:bottom-6"
    >
      <AnimatePresence mode="wait" initial={false}>
        {!isWidgetOpen ? (
          <motion.button
            key="calendar-fab"
            type="button"
            initial={{ x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 24, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={() => setIsWidgetOpen(true)}
            aria-label="Mostrar calendário"
            title="Abrir calendário"
            className="flex h-11 w-11 items-center justify-center rounded-l-full border border-r-0 border-blue-500/50 bg-ink-950 text-white shadow-xl shadow-slate-950/35 backdrop-blur transition-colors hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 md:h-12 md:w-12"
          >
            <CalendarDays className="size-5 text-blue-300" aria-hidden="true" />
          </motion.button>
        ) : (
          <motion.div
            key="calendar-panel"
            initial={{ x: 40, opacity: 0, scale: 0.92 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 40, opacity: 0, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="relative mr-3 flex flex-col items-end md:mr-5"
          >
            <div className="w-fit overflow-hidden rounded-xl border-2 border-indigo-500 bg-indigo-500 shadow-2xl shadow-black/50">
              <div className="flex items-center justify-between gap-2 px-2 py-1 md:gap-4 md:px-2.5">
                <span className="text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-white md:text-xs md:tracking-[0.18em]">
                  {monthLabel}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={isCalendarOpen ? "Fechar seletor de mês" : "Abrir seletor de mês"}
                    onClick={() => setIsCalendarOpen((open) => !open)}
                    className="rounded p-0.5 text-white transition-colors hover:bg-white/15"
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    type="button"
                    aria-label="Recolher calendário"
                    title="Recolher para a lateral"
                    onClick={() => {
                      setIsCalendarOpen(false);
                      setIsWidgetOpen(false);
                    }}
                    className="rounded p-0.5 text-white transition-colors hover:bg-white/15"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                className="relative z-0 h-20 w-32 shrink-0 md:h-32 md:w-48"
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
                      <div className="grid h-full w-full place-content-center rounded-lg bg-ink-950 text-3xl font-semibold tracking-tight text-white md:text-5xl">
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
                      <div className="relative grid h-full w-full place-content-center rounded-lg bg-ink-950 text-3xl font-semibold tracking-tight text-white md:text-5xl">
                        <span>{flip.toDay}</span>
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-medium text-indigo-300 md:bottom-1.5 md:text-xs">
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
                  "absolute bottom-full right-0 mb-2.5 w-fit rounded-lg border border-indigo-500 bg-ink-950 p-2.5 text-zinc-100 shadow-2xl shadow-black/60 md:bottom-0 md:right-full md:mb-0 md:mr-3 md:p-3",
                )}
              >
                <div className="mb-2 flex items-center justify-between gap-3 md:gap-4">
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
                  <span className="text-xs font-medium text-white md:text-sm">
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

                <div className="w-44 md:w-52">
                  <div className="mb-1.5 flex md:mb-2">
                    {WEEKDAYS.map((weekday) => (
                      <div
                        key={weekday}
                        className="block w-[calc(100%_/_7)] text-center text-[10px] text-zinc-400 md:text-[11px]"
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
                            "inline-block w-[calc(100%_/_7)] rounded py-0.5 text-center text-xs transition-colors md:py-1 md:text-sm",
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
                    className="mt-2 w-full rounded-full border border-zinc-700 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:border-indigo-500 hover:text-white md:text-xs"
                  >
                    Voltar para hoje
                  </button>
                </div>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
