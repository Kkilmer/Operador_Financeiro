"use client";

import { AnimatePresence, motion } from "motion/react";

import { cn } from "@/lib/utils/cn";

type Step = {
  id: string;
  label: string;
};

type MorphSteppedProgressProps = {
  steps: readonly Step[];
  currentStep: number;
  className?: string;
  tone?: "dark" | "light";
};

function CheckIcon() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function MorphSteppedProgress({
  steps,
  currentStep,
  className,
  tone = "dark",
}: MorphSteppedProgressProps) {
  const safeCurrent = Math.min(Math.max(currentStep, 0), Math.max(steps.length - 1, 0));
  const isDark = tone === "dark";

  return (
    <div className={cn("w-full", className)} aria-label="Progresso do preenchimento">
      <div className="flex items-center justify-between gap-2">
        {steps.map((step, index) => {
          const isComplete = index < safeCurrent;
          const isCurrent = index === safeCurrent;
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className={cn("flex items-center", !isLast && "flex-1")}>
              <div className="relative flex flex-col items-center">
                <motion.div
                  initial={false}
                  animate={{
                    backgroundColor:
                      isComplete || isCurrent
                        ? "rgb(99 102 241)"
                        : isDark
                          ? "rgb(24 24 27)"
                          : "rgb(255 255 255)",
                    borderColor:
                      isComplete || isCurrent
                        ? "rgb(129 140 248)"
                        : isDark
                          ? "rgb(63 63 70)"
                          : "rgb(203 213 225)",
                    color:
                      isComplete || isCurrent
                        ? "rgb(255 255 255)"
                        : isDark
                          ? "rgb(161 161 170)"
                          : "rgb(148 163 184)",
                    scale: isCurrent ? 1.08 : 1,
                    boxShadow: isCurrent
                      ? "0 0 0 4px rgba(99,102,241,0.18), 0 0 18px rgba(99,102,241,0.28)"
                      : "0 0 0 0px rgba(99,102,241,0)",
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className={cn(
                    "relative z-10 flex size-9 items-center justify-center rounded-full border-2 text-sm font-semibold",
                    isDark ? "shadow-none" : "shadow-sm",
                  )}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isComplete ? (
                      <motion.span
                        key="check"
                        initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
                        animate={{ opacity: 1, rotate: 0, scale: 1 }}
                        exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
                        transition={{ duration: 0.2 }}
                      >
                        <CheckIcon />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="number"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                      >
                        {index + 1}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.div>
                <span
                  className={cn(
                    "mt-2 hidden text-center text-[11px] font-medium sm:block",
                    isCurrent
                      ? isDark
                        ? "text-indigo-300"
                        : "text-indigo-700"
                      : isComplete
                        ? isDark
                          ? "text-zinc-200"
                          : "text-slate-700"
                        : isDark
                          ? "text-zinc-500"
                          : "text-slate-400",
                  )}
                >
                  {step.label}
                </span>
              </div>

              {!isLast ? (
                <div
                  className={cn(
                    "mx-2 mt-[-1.25rem] h-1 flex-1 overflow-hidden rounded-full sm:mt-[-1.5rem]",
                    isDark ? "bg-zinc-800" : "bg-slate-200",
                  )}
                >
                  <motion.div
                    initial={false}
                    animate={{ width: isComplete ? "100%" : "0%" }}
                    transition={{ type: "spring", stiffness: 260, damping: 30 }}
                    className={cn(
                      "h-full rounded-full",
                      isDark
                        ? "bg-gradient-to-r from-violet-500 via-indigo-500 to-indigo-400"
                        : "bg-indigo-600",
                    )}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className={cn("mt-3 text-center text-xs font-medium sm:hidden", isDark ? "text-zinc-400" : "text-slate-500")}>
        <span className={isDark ? "text-indigo-300" : "text-indigo-700"}>{steps[safeCurrent]?.label}</span>
        <span className={isDark ? "text-zinc-600" : "text-slate-400"}> · </span>
        {safeCurrent + 1}/{steps.length}
      </p>
    </div>
  );
}
