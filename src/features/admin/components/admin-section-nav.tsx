"use client";

import Link from "next/link";
import { motion } from "motion/react";

import { cn } from "@/lib/utils/cn";

type AdminSectionNavProps = {
  active: "usuarios" | "suporte";
};

const tabs = [
  { href: "/admin/usuarios" as const, value: "usuarios" as const, label: "Usuários" },
  { href: "/admin/suporte" as const, value: "suporte" as const, label: "Suporte" },
];

export function AdminSectionNav({ active }: AdminSectionNavProps) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Seções administrativas">
      {tabs.map((tab) => {
        const selected = active === tab.value;
        return (
          <Link
            key={tab.value}
            href={tab.href}
            aria-current={selected ? "page" : undefined}
            className={cn(
              "relative inline-flex min-h-10 items-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2",
              selected ? "text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
            )}
          >
            <span className="relative z-10">{tab.label}</span>
            {selected ? (
              <motion.span
                layoutId="admin-section-chip"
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
