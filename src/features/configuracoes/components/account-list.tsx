"use client";

import { AccountType } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  DeactivateIcon,
  EditIcon,
  StatusIcon,
  rowActionClass,
} from "@/components/ui/row-action-icons";
import { inactivateAccountAction } from "@/features/configuracoes/actions/inactivate-account";
import {
  settingsCell,
  settingsHeadCell,
  settingsLabel,
  settingsTable,
  settingsTableBody,
  settingsTableContainer,
  settingsTableHead,
} from "@/features/configuracoes/components/table-styles";

type AccountListItem = {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number | null;
  creditLimit: number | null;
  closingDay: number | null;
  dueDay: number | null;
  isActive: boolean;
  institution: {
    id: string;
    name: string;
  } | null;
  ownerPerson: {
    id: string;
    name: string;
  } | null;
  _count: {
    entries: number;
    purchases: number;
  };
};

type AccountListProps = {
  accounts: AccountListItem[];
  onEdit: (account: AccountListItem) => void;
};

function formatDecimal(value: number | null) {
  if (value === null || value === undefined) {
    return "-";
  }

  return Number.isFinite(value)
    ? new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value)
    : "-";
}

function accountTypeLabel(type: AccountType) {
  switch (type) {
    case AccountType.CHECKING:
      return "Conta corrente";
    case AccountType.SAVINGS:
      return "Conta poupança";
    case AccountType.DIGITAL_WALLET:
      return "Carteira digital";
    case AccountType.CASH:
      return "Dinheiro físico";
    case AccountType.CREDIT_CARD:
      return "Cartão de crédito";
    case AccountType.DEBIT_CARD:
      return "Cartão de débito";
    case AccountType.MULTIPLE_CARD:
      return "Cartão múltiplo";
    case AccountType.INVESTMENT:
      return "Investimento";
    default:
      return "Outro";
  }
}

export function AccountList({ accounts, onEdit }: AccountListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <div className="grid gap-3 md:hidden">
        {accounts.map((account) => {
          const statusLabel = account.isActive ? "Ativo" : "Inativo";

          return (
            <article
              key={account.id}
              className="rounded-3xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-900">
                    {account.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {accountTypeLabel(account.type)}
                  </p>
                </div>
                <span
                  title={statusLabel}
                  aria-label={`Status: ${statusLabel}`}
                  className={rowActionClass(
                    account.isActive ? "emerald" : "slate",
                    "lg",
                  )}
                >
                  <StatusIcon active={account.isActive} />
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-600">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Titular</p>
                  <p className="mt-1 font-medium text-slate-700">
                    {account.ownerPerson?.name ?? "-"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Saldo/Limite</p>
                  <p className="mt-1 font-medium text-slate-700">
                    Saldo: {formatDecimal(account.initialBalance)}
                  </p>
                  {account.creditLimit ? (
                    <p className="mt-1 font-medium text-slate-700">
                      Limite: {formatDecimal(account.creditLimit)}
                    </p>
                  ) : null}
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Histórico</p>
                  <p className="mt-1 font-medium text-slate-700">
                    {account._count.entries + account._count.purchases} vínculos
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(account)}
                  title="Editar"
                  aria-label="Editar conta ou cartão"
                  className={rowActionClass("neutral", "lg")}
                >
                  <EditIcon />
                </button>
                {account.isActive ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await inactivateAccountAction(account.id);
                        router.refresh();
                      })
                    }
                    title="Inativar"
                    aria-label="Inativar conta ou cartão"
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
              <th className={settingsHeadCell}>Titular</th>
              <th className={settingsHeadCell}>Tipo</th>
              <th className={settingsHeadCell}>Instituição</th>
              <th className={settingsHeadCell}>Saldo/Limite</th>
              <th className={settingsHeadCell}>Status</th>
              <th className={settingsHeadCell}>Uso no histórico</th>
              <th className={settingsHeadCell}>Ações</th>
            </tr>
          </thead>
          <tbody className={settingsTableBody}>
            {accounts.map((account) => {
              const statusLabel = account.isActive ? "Ativo" : "Inativo";

              return (
                <tr key={account.id}>
                  <td className={`${settingsCell} ${settingsLabel}`}>{account.name}</td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {account.ownerPerson?.name ?? "-"}
                  </td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {accountTypeLabel(account.type)}
                  </td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {account.institution?.name ?? "-"}
                  </td>
                  <td className={`${settingsCell} whitespace-nowrap text-slate-700`}>
                    <div className="space-y-1">
                      <p>Saldo: {formatDecimal(account.initialBalance)}</p>
                      {account.creditLimit ? (
                        <p>Limite: {formatDecimal(account.creditLimit)}</p>
                      ) : null}
                    </div>
                  </td>
                  <td className={settingsCell}>
                    <span
                      title={statusLabel}
                      aria-label={`Status: ${statusLabel}`}
                      className={rowActionClass(
                        account.isActive ? "emerald" : "slate",
                        "sm",
                      )}
                    >
                      <StatusIcon active={account.isActive} />
                    </span>
                  </td>
                  <td className={`${settingsCell} whitespace-nowrap text-slate-700`}>
                    {account._count.entries + account._count.purchases} vínculos
                  </td>
                  <td className={settingsCell}>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(account)}
                        title="Editar"
                        aria-label="Editar conta ou cartão"
                        className={rowActionClass("neutral")}
                      >
                        <EditIcon />
                      </button>
                      {account.isActive ? (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            startTransition(async () => {
                              await inactivateAccountAction(account.id);
                              router.refresh();
                            })
                          }
                          title="Inativar"
                          aria-label="Inativar conta ou cartão"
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
