import { ReactNode } from "react";

import { cn } from "@/lib/utils/cn";

type IconProps = {
  className?: string;
};

function ActionSvg({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-4 shrink-0", className)}
    >
      {children}
    </svg>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </ActionSvg>
  );
}

export function RemoveIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </ActionSvg>
  );
}

export function DeactivateIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
    </ActionSvg>
  );
}

export function ActivateIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <path d="M12 3v9" />
      <path d="M6.3 6.3a8 8 0 1 0 11.4 0" />
    </ActionSvg>
  );
}

export function MarkAsPaidIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="8.5 12.5 11 15 16 9.5" />
    </ActionSvg>
  );
}

export function ResetPasswordIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <circle cx="8" cy="15" r="4" />
      <path d="M10.85 12.15 19 4" />
      <path d="m16 4 3 0 0 3" />
      <path d="m14 7 3 3" />
    </ActionSvg>
  );
}

export function CopyLinkIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </ActionSvg>
  );
}

export function CopiedIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <polyline points="20 6 9 17 4 12" />
    </ActionSvg>
  );
}

export function StatusIcon({
  active,
  className,
}: IconProps & { active: boolean }) {
  if (active) {
    return (
      <ActionSvg className={className}>
        <circle cx="12" cy="12" r="9" />
        <polyline points="8.5 12.5 11 15 16 9.5" />
      </ActionSvg>
    );
  }

  return (
    <ActionSvg className={className}>
      <circle cx="12" cy="12" r="9" />
      <line x1="5.6" y1="5.6" x2="18.4" y2="18.4" />
    </ActionSvg>
  );
}

export function PendingStatusIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <path d="M10.3 4.5a1 1 0 0 1 .94-.65h1.52a1 1 0 0 1 .94.65L18.4 16H5.6L10.3 4.5Z" />
      <line x1="7.6" y1="11.2" x2="16.4" y2="11.2" />
      <line x1="6.4" y1="13.7" x2="17.6" y2="13.7" />
      <path d="M3.5 19.5h17l-1.5-3.5H5l-1.5 3.5Z" />
    </ActionSvg>
  );
}

export function PaidStatusIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <polyline points="20 6 9 17 4 12" />
    </ActionSvg>
  );
}

export function IncomingStatusIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <polyline points="7 7 12 12 17 7" />
      <line x1="12" y1="12" x2="12" y2="19" />
    </ActionSvg>
  );
}

export function SavedStatusIcon(props: IconProps) {
  return (
    <ActionSvg {...props}>
      <rect x="3" y="4" width="18" height="4" rx="1" />
      <path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </ActionSvg>
  );
}

export const rowActionButton =
  "inline-flex shrink-0 items-center justify-center rounded-full border transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60";

export const rowActionTones = {
  neutral:
    "border-zinc-700 bg-zinc-950/60 text-zinc-200 hover:border-indigo-400/50 hover:bg-zinc-800 hover:text-white focus-visible:ring-indigo-400",
  amber:
    "border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 focus-visible:ring-amber-400",
  emerald:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 focus-visible:ring-emerald-400",
  sky: "border-sky-500/30 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20 focus-visible:ring-sky-400",
  rose:
    "border-zinc-700 bg-zinc-950/60 text-rose-300 hover:border-rose-500/40 hover:bg-rose-500/10 focus-visible:ring-rose-400",
  slate:
    "border-zinc-700 bg-zinc-950/60 text-zinc-400 hover:border-zinc-500 hover:bg-zinc-800 focus-visible:ring-zinc-400",
};

const rowActionSizes = {
  sm: "size-8",
  md: "size-9",
  lg: "size-11",
};

export function rowActionClass(
  tone: keyof typeof rowActionTones = "neutral",
  size: keyof typeof rowActionSizes = "md",
  extra?: string,
) {
  return cn(rowActionButton, rowActionSizes[size], rowActionTones[tone], extra);
}
