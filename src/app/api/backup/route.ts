import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const userId = user.id;
  const [
    people,
    accounts,
    categories,
    paymentMethods,
    entries,
    purchases,
    installments,
    supportTickets,
  ] = await Promise.all([
    prisma.person.findMany({ where: { userId }, orderBy: { name: "asc" } }),
    prisma.financialAccount.findMany({ where: { userId }, orderBy: { name: "asc" } }),
    prisma.category.findMany({ where: { userId }, orderBy: { name: "asc" } }),
    prisma.paymentMethodOption.findMany({ where: { userId }, orderBy: { name: "asc" } }),
    prisma.financialEntry.findMany({ where: { userId }, orderBy: { eventDate: "asc" } }),
    prisma.installmentPurchase.findMany({ where: { userId }, orderBy: { purchaseDate: "asc" } }),
    prisma.installment.findMany({ where: { userId }, orderBy: { dueDate: "asc" } }),
    prisma.supportTicket.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
  ]);

  const backup = {
    format: "operador-financeiro-backup",
    version: 1,
    exportedAt: new Date().toISOString(),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    data: {
      people,
      accounts,
      categories,
      paymentMethods,
      entries,
      purchases,
      installments,
      supportTickets,
    },
    counts: {
      people: people.length,
      accounts: accounts.length,
      categories: categories.length,
      paymentMethods: paymentMethods.length,
      entries: entries.length,
      purchases: purchases.length,
      installments: installments.length,
      supportTickets: supportTickets.length,
    },
  };

  const dateLabel = new Date().toISOString().slice(0, 10);

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="operador-financeiro-backup-${dateLabel}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
