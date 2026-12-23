import { PropsWithChildren } from "react";

import { cn } from "@/lib/utils/cn";

type SectionCardProps = PropsWithChildren<{
  title: string;
  description?: string;
  className?: string;
}>;

export function SectionCard({ title, description, className, children }: SectionCardProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"
      />
      <div className="mb-5 flex flex-col gap-1">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">{title}</h2>
        {description ? <p className="text-sm text-zinc-400">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
