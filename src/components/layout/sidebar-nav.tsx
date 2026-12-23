"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { motion } from "motion/react";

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
      {visibleItems.map((item) => {
        const active = isNavItemActive(item, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative inline-flex min-h-10 items-center rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
              active
                ? "text-white"
                : "text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100",
              mobile && "w-full",
            )}
          >
            <span className="relative z-10">{item.label}</span>
            {active ? (
              <motion.span
                layoutId="mobile-nav-chip"
                className="absolute inset-0 z-0 rounded-md bg-gradient-to-r from-violet-600 to-indigo-600"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
