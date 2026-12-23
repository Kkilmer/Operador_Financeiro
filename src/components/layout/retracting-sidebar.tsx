"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  ADMIN_NAV_ITEM,
  isNavItemActive,
  NAV_ITEMS,
  type NavItemConfig,
} from "@/components/layout/nav-items";
import { logoutAction } from "@/features/auth/actions/logout";
import { cn } from "@/lib/utils/cn";

type IconName = NavItemConfig["icon"];

function NavIcon({ name }: { name: IconName }) {
  const shared = {
    stroke: "currentColor",
    fill: "none",
    strokeWidth: 2,
    viewBox: "0 0 24 24",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "size-5",
  };

  switch (name) {
    case "home":
      return (
        <svg {...shared}>
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );
    case "wallet":
      return (
        <svg {...shared}>
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...shared}>
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      );
    case "chart":
      return (
        <svg {...shared}>
          <line x1="12" y1="20" x2="12" y2="10" />
          <line x1="18" y1="20" x2="18" y2="4" />
          <line x1="6" y1="20" x2="6" y2="16" />
        </svg>
      );
    case "support":
      return (
        <svg {...shared}>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      );
    case "settings":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case "plus":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
      );
    case "users":
      return (
        <svg {...shared}>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

function BrandMark() {
  return (
    <motion.div
      layout
      className="grid size-10 shrink-0 place-content-center rounded-md bg-indigo-600"
    >
      <svg
        width="24"
        height="19"
        viewBox="0 0 50 39"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="fill-zinc-50"
      >
        <path d="M16.4992 2H37.5808L22.0816 24.9729H1L16.4992 2Z" />
        <path d="M17.4224 27.102L11.4192 36H33.5008L49 13.0271H32.7024L23.2064 27.102H17.4224Z" />
      </svg>
    </motion.div>
  );
}

function TitleSection({ open, userName }: { open: boolean; userName: string }) {
  return (
    <div className="mb-3 border-b border-zinc-800 pb-3">
      <div className="flex items-center justify-between rounded-md px-1 py-1">
        <div className="flex min-w-0 items-center gap-2">
          <BrandMark />
          {open ? (
            <motion.div
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.125 }}
              className="min-w-0"
            >
              <span className="block truncate text-xs font-semibold text-zinc-100">
                Operador Financeiro
              </span>
              <span className="block truncate text-xs text-zinc-500">{userName}</span>
            </motion.div>
          ) : null}
        </div>
        {open ? (
          <svg
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            viewBox="0 0 24 24"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="mr-2 size-4 shrink-0 text-zinc-500"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        ) : null}
      </div>
    </div>
  );
}

function Option({
  item,
  active,
  open,
}: {
  item: NavItemConfig;
  active: boolean;
  open: boolean;
}) {
  return (
    <motion.div layout>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        title={open ? undefined : item.label}
        className={cn(
          "relative flex h-10 w-full items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400",
          active
            ? "bg-indigo-500/15 text-indigo-300"
            : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100",
        )}
      >
        <motion.div layout className="grid h-full w-10 shrink-0 place-content-center text-lg">
          <NavIcon name={item.icon} />
        </motion.div>
        {open ? (
          <motion.span
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.125 }}
            className="truncate text-xs font-medium"
          >
            {item.label}
          </motion.span>
        ) : null}
      </Link>
    </motion.div>
  );
}

function ToggleClose({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  return (
    <motion.button
      layout
      type="button"
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      aria-label={open ? "Recolher navegação" : "Expandir navegação"}
      className="absolute bottom-0 left-0 right-0 border-t border-zinc-800 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-400"
    >
      <div className="flex items-center p-2">
        <motion.div layout className="grid size-10 place-content-center text-lg">
          <svg
            stroke="currentColor"
            fill="none"
            strokeWidth="2"
            viewBox="0 0 24 24"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={cn("size-5 transition-transform", open && "rotate-180")}
          >
            <polyline points="13 17 18 12 13 7" />
            <polyline points="6 17 11 12 6 7" />
          </svg>
        </motion.div>
        {open ? (
          <motion.span
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.125 }}
            className="text-xs font-medium"
          >
            Recolher
          </motion.span>
        ) : null}
      </div>
    </motion.button>
  );
}

type RetractingSidebarProps = {
  userName: string;
  userRole: "ADMIN" | "USER";
};

export function RetractingSidebar({ userName, userRole }: RetractingSidebarProps) {
  const [open, setOpen] = useState(true);
  const pathname = usePathname();
  const items = userRole === "ADMIN" ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : [...NAV_ITEMS];

  return (
    <motion.nav
      layout
      aria-label="Navegação principal"
      className="sticky top-0 z-40 h-screen shrink-0 overflow-hidden border-r border-zinc-800 bg-zinc-950 p-2"
      style={{ width: open ? "225px" : "fit-content" }}
    >
      <TitleSection open={open} userName={userName} />

      <div className="space-y-1 pb-28">
        {items.map((item) => (
          <Option
            key={item.href}
            item={item}
            active={isNavItemActive(item, pathname)}
            open={open}
          />
        ))}
      </div>

      <div className="absolute bottom-12 left-0 right-0 border-t border-zinc-800 px-2 py-2">
        <form action={logoutAction}>
          <motion.button
            layout
            type="submit"
            title={open ? undefined : "Sair"}
            className="flex h-10 w-full items-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <motion.div layout className="grid h-full w-10 shrink-0 place-content-center text-lg">
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </motion.div>
            {open ? (
              <motion.span
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.125 }}
                className="text-xs font-medium"
              >
                Sair
              </motion.span>
            ) : null}
          </motion.button>
        </form>
      </div>

      <ToggleClose open={open} setOpen={setOpen} />
    </motion.nav>
  );
}
