import type { Route } from "next";
import Link from "next/link";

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
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {ctaHref && ctaLabel ? (
        <div className="mt-5 flex justify-center">
          <Link
            href={ctaHref}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2"
          >
            {ctaLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
