"use client";

import Link from "next/link";
import type { Route } from "next";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type DotExpandButtonProps = {
  label: string;
  href?: Route;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  active?: boolean;
  variant?: "default" | "brand" | "subtle";
  className?: string;
  icon?: ReactNode;
};

const VARIANT_CLASSES = {
  default:
    "bg-zinc-800/90 text-zinc-200 hover:bg-white hover:text-zinc-950 hover:pl-2 active:bg-zinc-700",
  brand:
    "bg-indigo-500 text-white hover:bg-white hover:text-zinc-950 hover:pl-2 active:bg-indigo-600",
  subtle:
    "bg-zinc-900/80 text-zinc-300 hover:bg-white hover:text-zinc-950 hover:pl-2 active:bg-zinc-700",
} as const;

export function DotExpandButton({
  label,
  href,
  onClick,
  type = "button",
  active = false,
  variant = "default",
  className,
  icon,
}: DotExpandButtonProps) {
  const classes = cn(
    "group inline-flex h-10 items-center gap-2 rounded-full py-1.5 pl-3 pr-4 text-sm font-medium transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-zinc-950",
    active
      ? "bg-white pl-2 text-zinc-950 hover:bg-zinc-200"
      : VARIANT_CLASSES[variant],
    className,
  );

  const content = (
    <>
      <span
        className={cn(
          "inline-flex size-6 shrink-0 items-center justify-center rounded-full p-1 text-sm transition-colors duration-300 group-hover:bg-zinc-950 group-hover:text-white",
          active
            ? "bg-zinc-950 text-white"
            : variant === "brand"
              ? "bg-white text-indigo-600"
              : "bg-zinc-950 text-white",
        )}
      >
        {icon ?? (
          <svg
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            viewBox="0 0 24 24"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="-translate-x-[200%] text-[0px] transition-all duration-300 group-hover:translate-x-0 group-hover:text-lg group-hover:text-white group-active:-rotate-45"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        )}
      </span>
      <span className="truncate">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
