"use client";

import { PaymentMethod, PaymentMethodBehavior } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

import {
  DeactivateIcon,
  EditIcon,
  StatusIcon,
  rowActionClass,
} from "@/components/ui/row-action-icons";
import { inactivatePaymentMethodAction } from "@/features/configuracoes/actions/inactivate-payment-method";
import {
  settingsCell,
  settingsHeadCell,
  settingsLabel,
  settingsTable,
  settingsTableBody,
  settingsTableContainer,
  settingsTableHead,
} from "@/features/configuracoes/components/table-styles";

type PaymentMethodListItem = {
  id: string;
  name: string;
  behavior: PaymentMethodBehavior;
  paymentMethod: PaymentMethod;
  requiresInstallments: boolean;
  immediateSettlement: boolean;
  isActive: boolean;
};

type PaymentMethodListProps = {
  paymentMethods: PaymentMethodListItem[];
  onEdit: (paymentMethod: PaymentMethodListItem) => void;
};

function paymentBehaviorLabel(behavior: PaymentMethodBehavior) {
  switch (behavior) {
    case PaymentMethodBehavior.PIX:
      return "Pix";
    case PaymentMethodBehavior.DEBITO:
      return "Débito";
    case PaymentMethodBehavior.CREDITO_A_VISTA:
      return "Crédito à vista";
    case PaymentMethodBehavior.CREDITO_PARCELADO:
      return "Crédito parcelado";
    case PaymentMethodBehavior.DINHEIRO:
      return "Dinheiro";
    case PaymentMethodBehavior.TRANSFERENCIA:
      return "Transferência";
    case PaymentMethodBehavior.BOLETO:
      return "Boleto";
    default:
      return "Outro";
  }
}

export function PaymentMethodList({
  paymentMethods,
  onEdit,
}: PaymentMethodListProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <>
      <div className="grid gap-3 md:hidden">
        {paymentMethods.map((paymentMethod) => {
          const statusLabel = paymentMethod.isActive ? "Ativa" : "Inativa";

          return (
            <article
              key={paymentMethod.id}
              className="rounded-3xl border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-base font-semibold text-slate-900">
                    {paymentMethod.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {paymentBehaviorLabel(paymentMethod.behavior)}
                  </p>
                </div>
                <span
                  title={statusLabel}
                  aria-label={`Status: ${statusLabel}`}
                  className={rowActionClass(
                    paymentMethod.isActive ? "emerald" : "slate",
                    "lg",
                  )}
                >
                  <StatusIcon active={paymentMethod.isActive} />
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-600">
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Parcelamento</p>
                  <p className="mt-1 font-medium text-slate-700">
                    {paymentMethod.requiresInstallments ? "Permite parcelas" : "Sem parcelas"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Liquidação</p>
                  <p className="mt-1 font-medium text-slate-700">
                    {paymentMethod.immediateSettlement ? "Imediata" : "Não imediata"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(paymentMethod)}
                  title="Editar"
                  aria-label="Editar forma de pagamento"
                  className={rowActionClass("neutral", "lg")}
                >
                  <EditIcon />
                </button>
                {paymentMethod.isActive ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await inactivatePaymentMethodAction(paymentMethod.id);
                        router.refresh();
                      })
                    }
                    title="Inativar"
                    aria-label="Inativar forma de pagamento"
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
              <th className={settingsHeadCell}>Comportamento</th>
              <th className={settingsHeadCell}>Parcelamento</th>
              <th className={settingsHeadCell}>Liquidação</th>
              <th className={settingsHeadCell}>Status</th>
              <th className={settingsHeadCell}>Ações</th>
            </tr>
          </thead>
          <tbody className={settingsTableBody}>
            {paymentMethods.map((paymentMethod) => {
              const statusLabel = paymentMethod.isActive ? "Ativa" : "Inativa";

              return (
                <tr key={paymentMethod.id}>
                  <td className={`${settingsCell} ${settingsLabel}`}>{paymentMethod.name}</td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {paymentBehaviorLabel(paymentMethod.behavior)}
                  </td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {paymentMethod.requiresInstallments ? "Sim" : "Não"}
                  </td>
                  <td className={`${settingsCell} text-slate-700`}>
                    {paymentMethod.immediateSettlement ? "Imediata" : "Não imediata"}
                  </td>
                  <td className={settingsCell}>
                    <span
                      title={statusLabel}
                      aria-label={`Status: ${statusLabel}`}
                      className={rowActionClass(
                        paymentMethod.isActive ? "emerald" : "slate",
                        "sm",
                      )}
                    >
                      <StatusIcon active={paymentMethod.isActive} />
                    </span>
                  </td>
                  <td className={settingsCell}>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEdit(paymentMethod)}
                        title="Editar"
                        aria-label="Editar forma de pagamento"
                        className={rowActionClass("neutral")}
                      >
                        <EditIcon />
                      </button>
                      {paymentMethod.isActive ? (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            startTransition(async () => {
                              await inactivatePaymentMethodAction(paymentMethod.id);
                              router.refresh();
                            })
                          }
                          title="Inativar"
                          aria-label="Inativar forma de pagamento"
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
