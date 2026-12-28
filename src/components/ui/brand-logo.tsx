import { cn } from "@/lib/utils/cn";

export function BrandLogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="of-mark-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <linearGradient id="of-mark-wallet" x1="12" y1="22" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
        <linearGradient id="of-mark-green" x1="20" y1="30" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <clipPath id="of-mark-wclip">
          <rect x="13" y="23" width="35" height="27" rx="6.5" />
        </clipPath>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#of-mark-bg)" />
      <path d="M17 28L40.5 14.5C42.5 13.8 44.7 15 45.2 17L46.8 28H17Z" fill="url(#of-mark-green)" />
      <path d="M15 28L43 18.2C45 17.8 47 19.2 47.2 21.2L47.8 28H15Z" fill="#2563EB" />
      <rect x="13" y="23" width="35" height="27" rx="6.5" fill="url(#of-mark-wallet)" />
      <g clipPath="url(#of-mark-wclip)">
        <path d="M34 30H48V50H34V30Z" fill="url(#of-mark-green)" />
        <rect x="18.5" y="42.5" width="4.4" height="8" rx="1.2" fill="#34D399" />
        <rect x="25.2" y="37.5" width="4.4" height="13" rx="1.2" fill="#10B981" />
        <rect x="31.9" y="32.5" width="4.4" height="18" rx="1.2" fill="#059669" />
      </g>
      <path
        d="M14.5 46L23.5 35.5L30.5 39.5L41.5 27.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35.8 27.2L42.2 26.8L41.8 33.2"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="41.5" y="31.5" width="10.5" height="10" rx="5" fill="#1E3A8A" />
      <circle cx="46.8" cy="36.5" r="2.6" fill="#FBBF24" />
    </svg>
  );
}

type BrandLogoProps = {
  className?: string;
  forceTheme?: "light" | "dark";
};

export function BrandLogo({ className, forceTheme }: BrandLogoProps) {
  if (forceTheme === "light") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/icons/logo-light.svg"
        alt="Operador Financeiro"
        width={280}
        height={64}
        className={cn("h-9 w-auto select-none", className)}
      />
    );
  }

  if (forceTheme === "dark") {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/icons/logo-dark.svg"
        alt="Operador Financeiro"
        width={280}
        height={64}
        className={cn("h-9 w-auto select-none", className)}
      />
    );
  }

  return (
    <span className={cn("inline-flex items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icons/logo-light.svg"
        alt="Operador Financeiro"
        width={280}
        height={64}
        className="brand-logo-light h-9 w-auto select-none"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/icons/logo-dark.svg"
        alt="Operador Financeiro"
        width={280}
        height={64}
        className="brand-logo-dark h-9 w-auto select-none"
      />
    </span>
  );
}
