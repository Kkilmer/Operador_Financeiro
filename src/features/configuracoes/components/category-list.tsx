"use client";

import { CategoryType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  DeactivateIcon,
  EditIcon,
  StatusIcon,
  rowActionClass,
} from "@/components/ui/row-action-icons";
import { inactivateCategoryAction } from "@/features/configuracoes/actions/inactivate-category";
import {
  CategoryIconGlyph,
  getCategoryIconLabel,
} from "@/features/configuracoes/components/category-visual-options";
import {
  settingsCell,
  settingsHeadCell,
  settingsLabel,
  settingsTable,
  settingsTableBody,
  settingsTableContainer,
  settingsTableHead,
} from "@/features/configuracoes/components/table-styles";

type CategoryListItem = {
  id: string;
  name: string;
  type: CategoryType;
  color: string | null;
  icon: string | null;
  isActive: boolean;
  _count: {
    entries: number;
    purchases: number;
  };
};

type CategoryListProps = {
  categories: CategoryListItem[];
  onEdit: (category: CategoryListItem) => void;
};

function typeLabel(type: CategoryType) {
  switch (type) {
    case CategoryType.INCOME:
      return "Entrada";
    case CategoryType.EXPENSE:
      return "Saída";
    case CategoryType.BOTH:
      return "Ambos";
    case CategoryType.INVESTMENT:
      return "Guardado / Reserva";
    default:
      return type;
  }
}

export function CategoryList({ categories, onEdit }: CategoryListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <div className="grid gap-3 md:hidden">
        {categories.map((category) => {
          const statusLabel = category.isActive ? "Ativa" : "Inativa";

          return (
            <article
              key={category.id}
              className="rounded-3xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{ backgroundColor: category.color ?? "#64748B" }}
                  >
                    <CategoryIconGlyph icon={category.icon} className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-slate-900">
                      {category.name}
                    </h3>
                    <p className="text-sm text-slate-500">{typeLabel(category.type)}</p>
                  </div>
                </div>
                <span
                  title={statusLabel}
                  aria-label={`Status: ${statusLabel}`}
                  className={rowActionClass(
                    category.isActive ? "emerald" : "slate",
                    "lg",
                  )}
                >
                  <StatusIcon active={category.isActive} />
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Visual</p>
                  <p className="mt-1 font-medium text-slate-700">
                    {category.color ?? "Padrão"} · {getCategoryIconLabel(category.icon)}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Histórico</p>
                  <p className="mt-1 font-medium text-slate-700">
                    {category._count.entries + category._count.purchases} vínculos
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(category)}
                  title="Editar"
                  aria-label="Editar categoria"
                  className={rowActionClass("neutral", "lg")}
                >
                  <EditIcon />
                </button>
                {category.isActive ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await inactivateCategoryAction(category.id);
                        router.refresh();
                      })
                    }
                    title="Inativar"
                    aria-label="Inativar categoria"
                    className={rowActionClass("amber", "lg")}
                  >
                    <DeactivateIcon />
                  </button>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className={settingsTableContainer}>
        <table className={settingsTable}>
          <thead>
            <tr className={settingsTableHead}>
              <th className={settingsHeadCell}>Nome</th>
              <th className={settingsHeadCell}>Tipo</th>
              <th className={settingsHeadCell}>Visual</th>
              <th className={settingsHeadCell}>Status</th>
              <th className={settingsHeadCell}>Uso no histórico</th>
              <th className={settingsHeadCell}>Ações</th>
            </tr>
          </thead>
          <tbody className={settingsTableBody}>
            {categories.map((category) => {
              const statusLabel = category.isActive ? "Ativa" : "Inativa";

              return (
                <tr key={category.id}>
                  <td className={settingsCell}>
                    <div className="flex items-center gap-3">
                      <span
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: category.color ?? "#64748B" }}
                      >
                        <CategoryIconGlyph icon={category.icon} className="size-4" />
                      </span>
                      <span className={settingsLabel}>{category.name}</span>
                    </div>
                  </td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {typeLabel(category.type)}
                  </td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {category.color ?? "Padrão"} · {getCategoryIconLabel(category.icon)}
                  </td>
                  <td className={settingsCell}>
                    <span
                      title={statusLabel}
                      aria-label={`Status: ${statusLabel}`}
                      className={rowActionClass(
                        category.isActive ? "emerald" : "slate",
                        "sm",
                      )}
                    >
                      <StatusIcon active={category.isActive} />
                    </span>
                  </td>
                  <td className={`${settingsCell} whitespace-nowrap text-slate-700`}>
                    {category._count.entries + category._count.purchases} vínculos
                  </td>
                  <td className={settingsCell}>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(category)}
                        title="Editar"
                        aria-label="Editar categoria"
                        className={rowActionClass("neutral")}
                      >
                        <EditIcon />
                      </button>
                      {category.isActive ? (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            startTransition(async () => {
                              await inactivateCategoryAction(category.id);
                              router.refresh();
                            })
                          }
                          title="Inativar"
                          aria-label="Inativar categoria"
                          className={rowActionClass("amber")}
                        >
                          <DeactivateIcon />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
