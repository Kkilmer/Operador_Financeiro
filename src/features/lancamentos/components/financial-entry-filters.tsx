import {
  EntryFrequencyProfile,
  EntryType,
  PaymentMethod,
  SettlementStatus,
} from "@prisma/client";
import Link from "next/link";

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

function SelectField({
  label,
  name,
  defaultValue,
  children,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-1 basis-36 sm:flex-none">
      <span className="px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
        {label}
      </span>
      <select
        name={name}
        aria-label={label}
        defaultValue={defaultValue ?? ""}
        className="h-9 w-full min-w-0 rounded-xl border border-zinc-800 bg-zinc-950/70 px-3 text-xs font-medium text-zinc-200 outline-none transition hover:border-zinc-700 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
      >
        {children}
      </select>
    </label>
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
        <SelectField
          label="Status"
          name="entryStatus"
          defaultValue={filters.settlementStatus}
        >
          <option value="">Todos</option>
          <option value={SettlementStatus.SETTLED}>Pago/Recebido</option>
          <option value={SettlementStatus.PENDING}>Pendente</option>
        </SelectField>

        <SelectField label="Tipo" name="type" defaultValue={filters.type}>
          <option value="">Todos</option>
          <option value={EntryType.INCOME}>Entrada</option>
          <option value={EntryType.EXPENSE}>Saída</option>
          <option value={EntryType.SAVED}>Guardado/Poupança</option>
        </SelectField>

        <SelectField
          label="Recorrência"
          name="recurrence"
          defaultValue={filters.recurrence}
        >
          <option value="">Todos</option>
          <option value={EntryFrequencyProfile.FIXED}>Fixos</option>
          <option value={EntryFrequencyProfile.VARIABLE}>Variáveis/Pontuais</option>
        </SelectField>

        <SelectField
          label="Parcelamento"
          name="installment"
          defaultValue={
            typeof filters.isInstallment === "boolean"
              ? filters.isInstallment
                ? "parcelados"
                : "nao-parcelados"
              : ""
          }
        >
          <option value="">Todos</option>
          <option value="parcelados">Parcelados</option>
          <option value="nao-parcelados">Não parcelados</option>
        </SelectField>

        <SelectField label="Conta/Cartão" name="accountId" defaultValue={filters.accountId}>
          <option value="">Todos</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.label}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Pagamento"
          name="paymentMethod"
          defaultValue={filters.paymentMethod}
        >
          <option value="">Todos</option>
          {paymentMethods.map((paymentMethod) => (
            <option key={paymentMethod.id} value={paymentMethod.paymentMethod}>
              {paymentMethod.label || getPaymentMethodLabel(paymentMethod.paymentMethod)}
            </option>
          ))}
        </SelectField>

        <SelectField label="Categoria" name="categoryId" defaultValue={filters.categoryId}>
          <option value="">Todos</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </SelectField>

        <SelectField label="Pessoa" name="personId" defaultValue={filters.personId}>
          <option value="">Todos</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.label}
            </option>
          ))}
        </SelectField>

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
