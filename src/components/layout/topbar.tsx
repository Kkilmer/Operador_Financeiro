"use client";

import Link from "next/link";

import { logoutAction } from "@/features/auth/actions/logout";

type TopbarProps = {
  userName: string;
  onOpenMenu?: () => void;
};

export function Topbar({ userName, onOpenMenu }: TopbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-zinc-800 bg-zinc-900/70 px-4 py-3">
      <div className="flex min-w-0 items-center gap-3">
        {onOpenMenu ? (
          <button
            type="button"
            aria-label="Abrir menu"
            onClick={onOpenMenu}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-zinc-700 text-lg text-zinc-300 transition hover:bg-zinc-800 lg:hidden"
          >
            ☰
          </button>
        ) : null}

        <div className="min-w-0">
          <p className="text-xs uppercase tracking-[0.25em] text-indigo-400">Acesso rápido</p>
          <p className="truncate text-sm text-zinc-400">
            Lançamentos rápidos, parcelas e resumo mensal
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
        <span className="hidden rounded-full border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 sm:inline-flex">
          {userName}
        </span>
        <Link
          href="/lancamentos"
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          Ver lançamentos
        </Link>
        <Link
          href="/lancamentos/novo"
          className="inline-flex min-h-10 items-center justify-center rounded-full bg-indigo-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
        >
          Novo lançamento
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-zinc-700 bg-transparent px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            Sair
          </button>
        </form>
      </div>
    </div>
  );
}
