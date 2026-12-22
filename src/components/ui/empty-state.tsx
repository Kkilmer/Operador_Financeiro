import type { Route } from "next";

import { DotExpandButton } from "@/components/ui/dot-expand-button";

type EmptyStateProps = {
  title: string;
  description: string;
  ctaHref?: Route;
  ctaLabel?: string;
};

export function EmptyState({
  title,
  description,
  ctaHref,
  ctaLabel,
}: EmptyStateProps) {
  return (
    <div
      data-outline-card
      className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center"
    >
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {ctaHref && ctaLabel ? (
        <div className="mt-5 flex justify-center">
          <DotExpandButton href={ctaHref} label={ctaLabel} variant="brand" />
        </div>
      ) : null}
    </div>
  );
}
