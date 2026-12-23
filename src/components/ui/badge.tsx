import { PropsWithChildren } from "react";

import { cn } from "@/lib/utils/cn";

type BadgeProps = PropsWithChildren<{
  tone?: "slate" | "emerald" | "amber" | "sky";
}>;

export function Badge({ tone = "slate", children }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold tracking-wide",
        tone === "slate" && "border-slate-600/60 bg-slate-700/40 text-slate-200",
        tone === "emerald" && "border-emerald-400/40 bg-emerald-500/15 text-emerald-300",
        tone === "amber" && "border-amber-400/40 bg-amber-500/15 text-amber-300",
        tone === "sky" && "border-sky-400/40 bg-sky-500/15 text-sky-300",
      )}
    >
      {children}
    </span>
  );
}
