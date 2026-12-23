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
}: MorphSteppedProgressProps) {
  const safeCurrent = Math.min(Math.max(currentStep, 0), Math.max(steps.length - 1, 0));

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
                    backgroundColor: isComplete || isCurrent ? "rgb(79 70 229)" : "rgb(255 255 255)",
                    borderColor: isComplete || isCurrent ? "rgb(79 70 229)" : "rgb(203 213 225)",
                    color: isComplete || isCurrent ? "rgb(255 255 255)" : "rgb(148 163 184)",
                    scale: isCurrent ? 1.06 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="relative z-10 flex size-9 items-center justify-center rounded-full border-2 text-sm font-semibold shadow-sm"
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
                    isCurrent ? "text-indigo-700" : isComplete ? "text-slate-700" : "text-slate-400",
                  )}
                >
                  {step.label}
                </span>
              </div>

              {!isLast ? (
                <div className="mx-2 mt-[-1.25rem] h-1 flex-1 rounded-full bg-slate-200 sm:mt-[-1.5rem]">
                  <motion.div
                    initial={false}
                    animate={{ width: isComplete ? "100%" : "0%" }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="h-full rounded-full bg-indigo-600"
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-center text-xs font-medium text-slate-500 sm:hidden">
        {steps[safeCurrent]?.label} ({safeCurrent + 1}/{steps.length})
      </p>
    </div>
  );
}
