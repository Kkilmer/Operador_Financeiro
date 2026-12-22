import type { Route } from "next";

export type NavItemConfig = {
  href: Route;
  label: string;
  match: "exact" | "section";
  icon: "home" | "wallet" | "calendar" | "chart" | "support" | "settings" | "plus" | "users";
};

export const NAV_ITEMS: readonly NavItemConfig[] = [
  { href: "/dashboard", label: "Dashboard", match: "exact", icon: "home" },
  { href: "/lancamentos", label: "Lançamentos", match: "section", icon: "wallet" },
  { href: "/parcelas", label: "Parcelas", match: "exact", icon: "calendar" },
  { href: "/relatorios", label: "Relatórios", match: "exact", icon: "chart" },
  { href: "/suporte", label: "Suporte", match: "exact", icon: "support" },
  { href: "/configuracoes", label: "Configurações", match: "exact", icon: "settings" },
  { href: "/lancamentos/novo", label: "Novo lançamento", match: "exact", icon: "plus" },
];

export const ADMIN_NAV_ITEM: NavItemConfig = {
  href: "/admin/usuarios",
  label: "Admin",
  match: "section",
  icon: "users",
};

export function isNavItemActive(
  item: NavItemConfig,
  pathname: string,
): boolean {
  return item.match === "exact"
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
