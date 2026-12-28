"use client";

import { useState } from "react";

import { ChipTabs, ChipTabOption } from "@/components/ui/chip-tabs";
import { AccountSettingsSection } from "@/features/configuracoes/components/account-settings-section";
import {
  AnnualAccountBalanceCard,
  type AnnualAccountBalanceGroup,
} from "@/features/configuracoes/components/annual-account-balance-card";
import { CategorySettingsSection } from "@/features/configuracoes/components/category-settings-section";
import { DictionaryPanel } from "@/features/configuracoes/components/dictionary-panel";
import { MaintenancePanel } from "@/features/configuracoes/components/maintenance-panel";
import { PaymentMethodSettingsSection } from "@/features/configuracoes/components/payment-method-settings-section";

type SettingsPageProps = {
  accounts: Awaited<ReturnType<typeof import("@/features/configuracoes/services/list-accounts").listAccounts>>;
  categories: Awaited<ReturnType<typeof import("@/features/configuracoes/services/list-categories").listCategories>>;
  people: { id: string; name: string }[];
  paymentMethods: Awaited<
    ReturnType<typeof import("@/features/configuracoes/services/list-payment-method-options").listPaymentMethodOptions>
  >;
  annualBalances: AnnualAccountBalanceGroup[];
};

type SettingsTab = "accounts" | "categories" | "payment-methods" | "maintenance" | "dictionary";

const tabOptions: readonly ChipTabOption<SettingsTab>[] = [
  { value: "accounts", label: "Contas e cartões" },
  { value: "categories", label: "Categorias" },
  { value: "payment-methods", label: "Formas de pagamento" },
  { value: "maintenance", label: "Manutenção" },
  { value: "dictionary", label: "Dicionário" },
];

export function SettingsPage({
  accounts,
  categories,
  people,
  paymentMethods,
  annualBalances,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>("accounts");

  return (
    <main className="space-y-6">
      <section className="flex flex-col gap-4 rounded-3xl bg-ink-950 px-5 py-6 text-white sm:px-6 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-400">Configurações</p>
          <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">Base do app</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">
            Gerencie categorias, contas e formas de pagamento sem apagar histórico financeiro, faça
            backup ou consulte o dicionário de uso.
          </p>
        </div>
      </section>

      <div className="rounded-3xl border border-slate-200 bg-white px-3 py-3 sm:px-5 sm:py-4">
        <ChipTabs
          name="settings-tab"
          tone="light"
          aria-label="Seções de configurações"
          options={tabOptions}
          value={activeTab}
          onChange={setActiveTab}
        />
      </div>

      <div className="min-w-0">
        {activeTab === "accounts" ? (
          <div className="space-y-6">
            <AccountSettingsSection accounts={accounts} people={people} />
            <AnnualAccountBalanceCard groups={annualBalances} />
          </div>
        ) : null}
        {activeTab === "categories" ? (
          <CategorySettingsSection categories={categories} />
        ) : null}
        {activeTab === "payment-methods" ? (
          <PaymentMethodSettingsSection paymentMethods={paymentMethods} />
        ) : null}
        {activeTab === "maintenance" ? <MaintenancePanel /> : null}
        {activeTab === "dictionary" ? <DictionaryPanel /> : null}
      </div>
    </main>
  );
}
