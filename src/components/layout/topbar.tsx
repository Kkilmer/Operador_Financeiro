"use client";

import { logoutAction } from "@/features/auth/actions/logout";

import { DotExpandButton } from "@/components/ui/dot-expand-button";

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
        <DotExpandButton href="/lancamentos" label="Ver lançamentos" />
        <DotExpandButton href="/lancamentos/novo" label="Novo lançamento" variant="brand" />
        <form action={logoutAction}>
          <DotExpandButton type="submit" label="Sair" />
        </form>
      </div>
    </div>
  );
}
