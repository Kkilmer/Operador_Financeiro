"use client";

import { useEffect, useState } from "react";

import { SliderToggle } from "@/components/ui/slider-toggle";
import { cn } from "@/lib/utils/cn";

export const THEME_STORAGE_KEY = "of-theme";
export type AppTheme = "dark" | "light";

function SunIcon() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      stroke="currentColor"
      fill="none"
      strokeWidth="2"
      viewBox="0 0 24 24"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

const themeOptions = [
  { value: "dark", label: "Escuro", icon: <MoonIcon /> },
  { value: "light", label: "Claro", icon: <SunIcon /> },
] as const;

export function ThemeToggle({
  className,
  showLabel = false,
  collapsed = false,
}: {
  className?: string;
  showLabel?: boolean;
  collapsed?: boolean;
}) {
  const [theme, setTheme] = useState<AppTheme>("dark");

  useEffect(() => {
    const current: AppTheme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current);
  }, []);

  function changeTheme(next: AppTheme) {
    setTheme(next);
    document.documentElement.dataset.theme = next;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignora ambientes sem storage disponível.
    }
  }

  if (collapsed) {
    const nextTheme: AppTheme = theme === "dark" ? "light" : "dark";
    const label = theme === "dark" ? "Mudar para tema claro" : "Mudar para tema escuro";

    return (
      <button
        type="button"
        onClick={() => changeTheme(nextTheme)}
        aria-label={label}
        title={label}
        className={cn(
          "grid size-10 shrink-0 place-content-center rounded-md border border-zinc-800 bg-zinc-900/70 text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          className,
        )}
      >
        {theme === "dark" ? <MoonIcon /> : <SunIcon />}
      </button>
    );
  }

  return (
    <SliderToggle
      name="app-theme"
      aria-label="Tema do aplicativo"
      options={themeOptions}
      value={theme}
      onChange={changeTheme}
      tone={theme === "light" ? "light" : "dark"}
      compact
      hideLabels={!showLabel}
      className={cn(showLabel ? "w-full" : "w-fit", className)}
    />
  );
}
