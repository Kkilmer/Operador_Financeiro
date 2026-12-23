"use client";

import { motion } from "motion/react";

import { cn } from "@/lib/utils/cn";

export type ChipTabOption<T extends string> = {
  value: T;
  label: string;
};

type ChipTabsProps<T extends string> = {
  name?: string;
  options: readonly ChipTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  tone?: "dark" | "light";
  className?: string;
  "aria-label"?: string;
};

export function ChipTabs<T extends string>({
  name,
  options,
  value,
  onChange,
  disabled = false,
  tone = "dark",
  className,
  "aria-label": ariaLabel,
}: ChipTabsProps<T>) {
  const isDark = tone === "dark";

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn("flex flex-wrap items-center gap-2", className)}
    >
      {name ? <input type="hidden" name={name} value={value} /> : null}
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
            className={cn(
              "relative rounded-md px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
              isDark ? "focus-visible:ring-offset-zinc-950" : "focus-visible:ring-offset-white",
              selected
                ? "text-white"
                : isDark
                  ? "text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <span className="relative z-10">{option.label}</span>
            {selected ? (
              <motion.span
                layoutId={`chip-tab-${name ?? ariaLabel ?? "default"}`}
                className="absolute inset-0 z-0 rounded-md bg-gradient-to-r from-violet-600 to-indigo-600"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
