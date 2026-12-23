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
    <div className="rounded-2xl border border-dashed border-zinc-700/80 bg-zinc-950/40 px-6 py-10 text-center">
      <div className="mx-auto mb-4 inline-flex size-11 items-center justify-center rounded-full border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
        <svg
          stroke="currentColor"
          fill="none"
          strokeWidth="1.8"
          viewBox="0 0 24 24"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="size-5"
        >
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <line x1="3" y1="10" x2="21" y2="10" />
          <line x1="8" y1="15" x2="13" y2="15" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-zinc-100">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">{description}</p>
      {ctaHref && ctaLabel ? (
        <div className="mt-5 flex justify-center">
          <Link
            href={ctaHref}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-950/40 transition hover:from-violet-500 hover:to-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            {ctaLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
