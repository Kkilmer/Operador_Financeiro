"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

export type LoadButtonStatus = "neutral" | "loading" | "success" | "error";

type LoadButtonProps = {
  label: string;
  pendingLabel?: string;
  status?: LoadButtonStatus;
  loading?: boolean;
  type?: "button" | "submit" | "reset";
  onClick?: () => void;
  disabled?: boolean;
  variant?: "brand" | "light" | "dark";
  className?: string;
  icon?: ReactNode;
};

const VARIANT_CLASSES: Record<
  "brand" | "light" | "dark",
  Record<LoadButtonStatus, string>
> = {
  brand: {
    neutral: "bg-indigo-500 text-white hover:bg-indigo-600",
    loading: "bg-indigo-300 text-zinc-950 pointer-events-none",
    success: "bg-emerald-500 text-white",
    error: "bg-rose-500 text-white",
  },
  light: {
    neutral: "border border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
    loading: "border border-zinc-700 bg-zinc-700 text-zinc-200 pointer-events-none",
    success: "border border-emerald-500 bg-emerald-600 text-white",
    error: "border border-rose-500 bg-rose-600 text-white",
  },
  dark: {
    neutral:
      "border border-zinc-600 bg-zinc-900 font-mono uppercase text-zinc-200 hover:text-indigo-300",
    loading: "border border-zinc-700 bg-zinc-800 text-zinc-400 pointer-events-none",
    success: "border border-emerald-500 bg-emerald-600 text-white",
    error: "border border-rose-500 bg-rose-600 text-white",
  },
};

const STATUS_ANNOUNCEMENT: Record<LoadButtonStatus, string> = {
  neutral: "",
  loading: "Carregando",
  success: "Concluído com sucesso",
  error: "Não foi possível concluir",
};

function LoaderIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-5 animate-spin"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeOpacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
      className="size-6"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2.5"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-6"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function LoadButton({
  label,
  pendingLabel,
  status,
  loading = false,
  type = "button",
  onClick,
  disabled = false,
  variant = "brand",
  className,
  icon,
}: LoadButtonProps) {
  const state: LoadButtonStatus = status ?? (loading ? "loading" : "neutral");
  const isDisabled = disabled || state === "loading";

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-busy={state === "loading"}
      data-load-state={state}
      className={cn(
        "relative inline-flex min-h-11 items-center justify-center overflow-hidden rounded-full px-5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-zinc-950 disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant][state],
        className,
      )}
    >
      <span className="sr-only">{state === "loading" ? (pendingLabel ?? label) : label}</span>

      <motion.span
        aria-hidden="true"
        animate={{ y: state === "neutral" ? 0 : 6, opacity: state === "neutral" ? 1 : 0 }}
        transition={{ duration: 0.2 }}
        className="inline-flex items-center gap-2"
      >
        {icon}
        {label}
      </motion.span>

      <AnimatePresence>
        {state !== "neutral" ? (
          <motion.span
            key={state}
            aria-hidden="true"
            initial={{ y: -12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 grid place-content-center"
          >
            {state === "loading" ? (
              <LoaderIcon />
            ) : state === "success" ? (
              <CheckIcon />
            ) : (
              <CloseIcon />
            )}
          </motion.span>
        ) : null}
      </AnimatePresence>

      <span role="status" aria-live="polite" className="sr-only">
        {STATUS_ANNOUNCEMENT[state]}
      </span>
    </button>
  );
}
