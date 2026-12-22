"use client";

import type { Route } from "next";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { DotExpandButton } from "@/components/ui/dot-expand-button";
import { cn } from "@/lib/utils/cn";

type SidebarItem = {
  href: Route;
  label: string;
  match: "exact" | "section";
};

const items = [
  { href: "/dashboard", label: "Dashboard", match: "exact" },
  { href: "/lancamentos", label: "Lançamentos", match: "section" },
  { href: "/parcelas", label: "Parcelas", match: "exact" },
  { href: "/relatorios", label: "Relatórios", match: "exact" },
  { href: "/suporte", label: "Suporte", match: "exact" },
  { href: "/configuracoes", label: "Configurações", match: "exact" },
  { href: "/lancamentos/novo", label: "Novo lançamento", match: "exact" },
] satisfies readonly SidebarItem[];

type SidebarNavProps = {
  className?: string;
  mobile?: boolean;
  onNavigate?: () => void;
  onClose?: () => void;
  isAdmin?: boolean;
};

export function SidebarNav({ className, mobile = false, onNavigate, isAdmin = false }: SidebarNavProps) {
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const visibleItems: SidebarItem[] = isAdmin
    ? [...items, { href: "/admin/usuarios", label: "Admin", match: "section" as const }]
    : [...items];

  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      onNavigate?.();
      previousPathnameRef.current = pathname;
    }
  }, [onNavigate, pathname]);

  return (
    <nav
      aria-label="Navegação principal"
      className={cn(
        "flex flex-wrap items-center gap-2",
        mobile && "flex-col items-stretch",
        className,
      )}
    >
      {visibleItems.map((item) => {
        const active =
          item.match === "exact"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <DotExpandButton
            key={item.href}
            href={item.href}
            label={item.label}
            active={active}
            variant="subtle"
            className={cn("h-9 text-xs", mobile && "w-full justify-start text-sm")}
          />
        );
      })}
    </nav>
  );
}
