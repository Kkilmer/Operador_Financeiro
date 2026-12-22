"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import { DotExpandButton } from "@/components/ui/dot-expand-button";
import {
  ADMIN_NAV_ITEM,
  isNavItemActive,
  NAV_ITEMS,
  type NavItemConfig,
} from "@/components/layout/nav-items";
import { cn } from "@/lib/utils/cn";

type SidebarNavProps = {
  className?: string;
  mobile?: boolean;
  onNavigate?: () => void;
  isAdmin?: boolean;
};

export function SidebarNav({ className, mobile = false, onNavigate, isAdmin = false }: SidebarNavProps) {
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const visibleItems: NavItemConfig[] = isAdmin
    ? [...NAV_ITEMS, ADMIN_NAV_ITEM]
    : [...NAV_ITEMS];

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
      {visibleItems.map((item) => (
        <DotExpandButton
          key={item.href}
          href={item.href}
          label={item.label}
          active={isNavItemActive(item, pathname)}
          variant="subtle"
          className={cn("h-9 text-xs", mobile && "w-full justify-start text-sm")}
        />
      ))}
    </nav>
  );
}
