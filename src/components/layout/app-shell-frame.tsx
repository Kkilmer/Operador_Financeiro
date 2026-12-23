"use client";

import { PropsWithChildren, useEffect, useState } from "react";

import { RetractingSidebar } from "@/components/layout/retracting-sidebar";
import { SidebarNav } from "@/components/layout/sidebar-nav";
import { logoutAction } from "@/features/auth/actions/logout";
import { FlipCalendar } from "@/components/ui/flip-calendar";
import { OutlineCards } from "@/components/ui/outline-cards";

type AppShellFrameProps = PropsWithChildren<{
  userName: string;
  userRole: "ADMIN" | "USER";
}>;

function BrandMark() {
  return (
    <svg
      width="32"
      height="25"
      viewBox="0 0 50 39"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="fill-indigo-400"
    >
      <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
      <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
    </svg>
  );
}

export function AppShellFrame({ children, userName, userRole }: AppShellFrameProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="flex min-h-screen bg-zinc-950">
      <div className="hidden lg:block">
        <RetractingSidebar userName={userName} userRole={userRole} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950/90 px-4 backdrop-blur lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            <span className="truncate text-sm font-semibold tracking-tight text-zinc-100">
              Operador Financeiro
            </span>
          </div>
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={() => setIsMobileMenuOpen(true)}
            className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800"
          >
            ☰
          </button>
        </header>

        {isMobileMenuOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Fechar menu"
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <div className="relative h-full w-80 max-w-[88vw] overflow-y-auto border-r border-zinc-800 bg-zinc-950 p-5">
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BrandMark />
                  <span className="text-sm font-semibold text-zinc-100">Operador Financeiro</span>
                </div>
                <button
                  type="button"
                  aria-label="Fechar menu"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="inline-flex size-9 items-center justify-center rounded-full border border-zinc-700 text-zinc-300 transition hover:bg-zinc-800"
                >
                  ✕
                </button>
              </div>
              <SidebarNav
                mobile
                isAdmin={userRole === "ADMIN"}
                onNavigate={() => setIsMobileMenuOpen(false)}
              />
              <form action={logoutAction} className="mt-6 border-t border-zinc-800 pt-4">
                <button
                  type="submit"
                  className="inline-flex min-h-10 w-full items-center justify-center rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-100"
                >
                  Sair
                </button>
              </form>
            </div>
          </div>
        ) : null}

        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 md:px-8">
          <OutlineCards>
            <div className="min-h-[calc(100vh-13rem)] min-w-0 rounded-3xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-6">
              {children}
            </div>
          </OutlineCards>
        </div>
      </div>

      <FlipCalendar />
    </div>
  );
}
