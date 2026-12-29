import {
  EntryFrequencyProfile,
  EntryType,
  PaymentMethod,
  SettlementStatus,
} from "@prisma/client";
import Link from "next/link";

import {
  StaggeredDropdown,
  type StaggeredDropdownOption,
} from "@/components/ui/staggered-dropdown";
import { SubmitButton } from "@/features/lancamentos/components/submit-button";
import { FinancialEntryListFilters } from "@/features/lancamentos/services/list-financial-entries";
import { getPaymentMethodLabel } from "@/features/lancamentos/utils/financial-entry-presentations";

type FilterOption = {
  id: string;
  label: string;
};

type PaymentMethodFilterOption = FilterOption & {
  paymentMethod: PaymentMethod;
};

type FinancialEntryFiltersProps = {
  selectedMonth: string;
  filters: FinancialEntryListFilters;
  people: FilterOption[];
  accounts: FilterOption[];
  categories: FilterOption[];
  paymentMethods: PaymentMethodFilterOption[];
};

function DropdownField({
  label,
  name,
  defaultValue,
  options,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  options: StaggeredDropdownOption[];
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1 basis-36 sm:flex-none">
      <span className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
        {label}
      </span>
      <StaggeredDropdown
        name={name}
        ariaLabel={label}
        defaultValue={defaultValue ?? ""}
        options={options}
        placeholder="Todos"
        compact
      />
    </div>
  );
}

export function FinancialEntryFilters({
  selectedMonth,
  filters,
  people,
  accounts,
  categories,
  paymentMethods,
}: FinancialEntryFiltersProps) {
  return (
    <form
      method="get"
      className="rounded-3xl border border-zinc-800/90 bg-zinc-900/60 p-4 shadow-panel"
    >
      <input type="hidden" name="month" value={selectedMonth} />

      <div className="flex flex-wrap items-end gap-2">
        <DropdownField
          label="Status"
          name="entryStatus"
          defaultValue={filters.settlementStatus}
          options={[
            { value: "", label: "Todos" },
            { value: SettlementStatus.SETTLED, label: "Pago/Recebido" },
            { value: SettlementStatus.PENDING, label: "Pendente" },
          ]}
        />

        <DropdownField
          label="Tipo"
          name="type"
          defaultValue={filters.type}
          options={[
            { value: "", label: "Todos" },
            { value: EntryType.INCOME, label: "Entrada" },
            { value: EntryType.EXPENSE, label: "Saída" },
            { value: EntryType.SAVED, label: "Guardado/Poupança" },
          ]}
        />

        <DropdownField
          label="Recorrência"
          name="recurrence"
          defaultValue={filters.recurrence}
          options={[
            { value: "", label: "Todos" },
            { value: EntryFrequencyProfile.FIXED, label: "Fixos" },
            { value: EntryFrequencyProfile.VARIABLE, label: "Variáveis/Pontuais" },
          ]}
        />

        <DropdownField
          label="Parcelamento"
          name="installment"
          defaultValue={
            typeof filters.isInstallment === "boolean"
              ? filters.isInstallment
                ? "parcelados"
                : "nao-parcelados"
              : ""
          }
          options={[
            { value: "", label: "Todos" },
            { value: "parcelados", label: "Parcelados" },
            { value: "nao-parcelados", label: "Não parcelados" },
          ]}
        />

        <DropdownField
          label="Conta/Cartão"
          name="accountId"
          defaultValue={filters.accountId}
          options={[
            { value: "", label: "Todos" },
            ...accounts.map((account) => ({ value: account.id, label: account.label })),
          ]}
        />

        <DropdownField
          label="Pagamento"
          name="paymentMethod"
          defaultValue={filters.paymentMethod}
          options={[
            { value: "", label: "Todos" },
            ...paymentMethods.map((paymentMethod) => ({
              value: paymentMethod.paymentMethod,
              label: paymentMethod.label || getPaymentMethodLabel(paymentMethod.paymentMethod),
            })),
          ]}
        />

        <DropdownField
          label="Categoria"
          name="categoryId"
          defaultValue={filters.categoryId}
          options={[
            { value: "", label: "Todos" },
            ...categories.map((category) => ({ value: category.id, label: category.label })),
          ]}
        />

        <DropdownField
          label="Pessoa"
          name="personId"
          defaultValue={filters.personId}
          options={[
            { value: "", label: "Todos" },
            ...people.map((person) => ({ value: person.id, label: person.label })),
          ]}
        />

        <div className="ml-auto flex items-center gap-2 pt-4">
          <SubmitButton
            label="Aplicar filtros"
            pendingLabel="Aplicando filtros..."
            className="min-h-9 rounded-full px-4 py-1.5 text-xs"
          />
          <Link
            href={`/lancamentos?month=${selectedMonth}`}
            className="inline-flex min-h-9 items-center rounded-full border border-zinc-700 bg-zinc-950/60 px-4 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-100"
          >
            Limpar
          </Link>
        </div>
      </div>
    </form>
  );
}
