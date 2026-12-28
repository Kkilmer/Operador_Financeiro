"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type SliderToggleOption<T extends string> = {
  value: T;
  label: string;
  icon?: ReactNode;
};

type SliderToggleProps<T extends string> = {
  name?: string;
  options: readonly [SliderToggleOption<T>, SliderToggleOption<T>];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  tone?: "dark" | "light";
  compact?: boolean;
  hideLabels?: boolean;
  className?: string;
  "aria-label"?: string;
};

const BASE_BUTTON =
  "relative z-10 flex flex-1 items-center justify-center gap-2 whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const COMPACT_BUTTON =
  "relative z-10 flex flex-1 items-center justify-center gap-1 whitespace-nowrap px-2 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

export function SliderToggle<T extends string>({
  name,
  options,
  value,
  onChange,
  disabled = false,
  tone = "dark",
  compact = false,
  hideLabels = false,
  className,
  "aria-label": ariaLabel,
}: SliderToggleProps<T>) {
  const isDark = tone === "dark";
  const secondValue = options[1].value;

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      data-slider-toggle=""
      className={cn(
        "relative flex items-center rounded-full",
        compact ? "p-0.5" : "p-1",
        isDark ? "bg-zinc-950 ring-1 ring-zinc-700 focus-visible:ring-offset-zinc-950" : "bg-slate-100 ring-1 ring-slate-300 focus-visible:ring-offset-white",
        className,
      )}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}

      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-0 flex",
          compact ? "inset-0.5" : "inset-1",
          value === secondValue ? "justify-end" : "justify-start",
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", damping: 15, stiffness: 250 }}
          className="h-full w-1/2 rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 shadow-md shadow-indigo-950/30"
        />
      </div>

      {options.map((option) => {
        const selected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            aria-label={hideLabels ? option.label : undefined}
            title={hideLabels ? option.label : undefined}
            className={cn(
              compact ? COMPACT_BUTTON : BASE_BUTTON,
              selected
                ? "text-white"
                : isDark
                  ? "text-zinc-400 hover:text-zinc-100"
                  : "text-slate-600 hover:text-slate-900",
            )}
          >
            {option.icon ? <span className="relative z-10 flex items-center">{option.icon}</span> : null}
            {hideLabels ? null : <span className="relative z-10">{option.label}</span>}
          </button>
        );
      })}
    </div>
  );
}
