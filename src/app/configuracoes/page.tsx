import { EntryType, SettlementStatus } from "@prisma/client";

import type { AnnualAccountBalanceGroup } from "@/features/configuracoes/components/annual-account-balance-card";
import { SettingsPage } from "@/features/configuracoes/components/settings-page";
import { listAccounts } from "@/features/configuracoes/services/list-accounts";
import { listCategories } from "@/features/configuracoes/services/list-categories";
import { listPaymentMethodOptions } from "@/features/configuracoes/services/list-payment-method-options";
import { requireCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export default async function SettingsRoutePage() {
  const userId = await requireCurrentUserId();
  const [accounts, categories, paymentMethods, people, annualEntries] = await Promise.all([
    listAccounts(),
    listCategories(),
    listPaymentMethodOptions(),
    prisma.person.findMany({
      where: { userId, isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    prisma.financialEntry.findMany({
      where: {
        userId,
        deletedAt: null,
        settlementStatus: { not: SettlementStatus.CANCELED },
      },
      select: {
        accountId: true,
        type: true,
        amount: true,
        competenceDate: true,
        account: {
          select: {
            id: true,
            name: true,
            type: true,
          },
        },
      },
    }),
  ]);

  const byYear = new Map<number, Map<string, {
    accountId: string;
    accountName: string;
    accountType: string;
    income: number;
    expense: number;
    saved: number;
    entryCount: number;
  }>>();

  for (const entry of annualEntries) {
    const year = entry.competenceDate.getUTCFullYear();
    const amount = Number(entry.amount);
    let yearMap = byYear.get(year);

    if (!yearMap) {
      yearMap = new Map();
      byYear.set(year, yearMap);
    }

    let accRow = yearMap.get(entry.accountId);
    if (!accRow) {
      accRow = {
        accountId: entry.account.id,
        accountName: entry.account.name,
        accountType: entry.account.type,
        income: 0,
        expense: 0,
        saved: 0,
        entryCount: 0,
      };
      yearMap.set(entry.accountId, accRow);
    }

    if (entry.type === EntryType.INCOME) {
      accRow.income += amount;
    } else if (entry.type === EntryType.EXPENSE) {
      accRow.expense += amount;
    } else if (entry.type === EntryType.SAVED) {
      accRow.saved += amount;
    }
    accRow.entryCount += 1;
  }

  const annualBalances: AnnualAccountBalanceGroup[] = Array.from(byYear.entries())
    .sort(([a], [b]) => b - a)
    .map(([year, accountsMap]) => {
      const rows = Array.from(accountsMap.values())
        .map((row) => ({
          ...row,
          net: row.income - row.expense - row.saved,
        }))
        .sort((a, b) => a.accountName.localeCompare(b.accountName, "pt-BR"));

      const totals = rows.reduce(
        (acc, row) => ({
          income: acc.income + row.income,
          expense: acc.expense + row.expense,
          saved: acc.saved + row.saved,
          net: acc.net + row.net,
          entryCount: acc.entryCount + row.entryCount,
        }),
        { income: 0, expense: 0, saved: 0, net: 0, entryCount: 0 },
      );

      return { year, totals, accounts: rows };
    });

  return (
    <SettingsPage
      accounts={accounts}
      categories={categories}
      people={people}
      paymentMethods={paymentMethods}
      annualBalances={annualBalances}
    />
  );
}
