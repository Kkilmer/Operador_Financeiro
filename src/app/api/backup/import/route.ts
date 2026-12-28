import {
  AccountType,
  CategoryType,
  EntryFrequencyProfile,
  EntryOrigin,
  EntryType,
  InstallmentStatus,
  PaymentMethod,
  PaymentMethodBehavior,
  SettlementStatus,
  SupportTicketStatus,
  SupportTicketType,
} from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export const dynamic = "force-dynamic";

const MAX_BACKUP_BYTES = 15 * 1024 * 1024;

const nullableDateString = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((value) => {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  });

const requiredDateString = z.union([z.string(), z.date()]).transform((value, ctx) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Data inválida no arquivo de backup." });
    return z.NEVER;
  }
  return date;
});

const numericValue = z.union([z.number(), z.string()]).transform((value, ctx) => {
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Valor numérico inválido no arquivo de backup." });
    return z.NEVER;
  }
  return parsed;
});

const nullableNumericValue = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((value) => {
    if (value === null || value === undefined || value === "") return null;
    const parsed = typeof value === "number" ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  });

const backupSchema = z.object({
  format: z.literal("operador-financeiro-backup"),
  version: z.literal(1),
  data: z.object({
    people: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1),
          code: z.string().min(1),
          isActive: z.boolean().optional().default(true),
        }),
      )
      .default([]),
    accounts: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1),
          type: z.nativeEnum(AccountType),
          institutionId: z.string().nullable().optional(),
          ownerPersonId: z.string().nullable().optional(),
          isShared: z.boolean().optional().default(false),
          currency: z.string().optional().default("BRL"),
          initialBalance: nullableNumericValue,
          creditLimit: nullableNumericValue,
          closingDay: z.number().int().nullable().optional(),
          dueDay: z.number().int().nullable().optional(),
          isActive: z.boolean().optional().default(true),
        }),
      )
      .default([]),
    categories: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1),
          type: z.nativeEnum(CategoryType),
          color: z.string().nullable().optional(),
          icon: z.string().nullable().optional(),
          parentCategoryId: z.string().nullable().optional(),
          isEssential: z.boolean().optional().default(false),
          isActive: z.boolean().optional().default(true),
        }),
      )
      .default([]),
    paymentMethods: z
      .array(
        z.object({
          id: z.string().min(1),
          name: z.string().min(1),
          behavior: z.nativeEnum(PaymentMethodBehavior),
          paymentMethod: z.nativeEnum(PaymentMethod),
          requiresInstallments: z.boolean().optional().default(false),
          immediateSettlement: z.boolean().optional().default(false),
          isActive: z.boolean().optional().default(true),
        }),
      )
      .default([]),
    entries: z
      .array(
        z.object({
          id: z.string().min(1),
          type: z.nativeEnum(EntryType),
          description: z.string().min(1),
          amount: numericValue,
          eventDate: requiredDateString,
          competenceDate: requiredDateString,
          personId: z.string().min(1),
          accountId: z.string().min(1),
          categoryId: z.string().nullable().optional(),
          paymentMethod: z.nativeEnum(PaymentMethod),
          settlementStatus: z.nativeEnum(SettlementStatus),
          frequencyProfile: z.nativeEnum(EntryFrequencyProfile).optional().default(EntryFrequencyProfile.VARIABLE),
          isInstallment: z.boolean().optional().default(false),
          notes: z.string().nullable().optional(),
          origin: z.nativeEnum(EntryOrigin).optional().default(EntryOrigin.MANUAL),
          deletedAt: nullableDateString,
        }),
      )
      .default([]),
    purchases: z
      .array(
        z.object({
          id: z.string().min(1),
          description: z.string().min(1),
          totalAmount: numericValue,
          installmentCount: z.number().int().positive(),
          installmentAmount: numericValue,
          purchaseDate: requiredDateString,
          notes: z.string().nullable().optional(),
          personId: z.string().min(1),
          accountId: z.string().min(1),
          categoryId: z.string().min(1),
        }),
      )
      .default([]),
    installments: z
      .array(
        z.object({
          id: z.string().min(1),
          installmentPurchaseId: z.string().min(1),
          financialEntryId: z.string().min(1),
          number: z.number().int().positive(),
          amount: numericValue,
          dueDate: requiredDateString,
          competenceDate: requiredDateString,
          status: z.nativeEnum(InstallmentStatus),
        }),
      )
      .default([]),
    supportTickets: z
      .array(
        z.object({
          id: z.string().min(1),
          type: z.nativeEnum(SupportTicketType),
          description: z.string().min(1),
          status: z.nativeEnum(SupportTicketStatus).optional().default(SupportTicketStatus.OPEN),
          adminResponse: z.string().nullable().optional(),
        }),
      )
      .default([]),
  }),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  let rawJson: unknown;
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");

      if (!(file instanceof File)) {
        return NextResponse.json({ error: "Selecione um arquivo JSON de backup." }, { status: 400 });
      }
      if (file.size > MAX_BACKUP_BYTES) {
        return NextResponse.json({ error: "Arquivo excede o limite de 15 MB." }, { status: 400 });
      }

      const text = await file.text();
      rawJson = JSON.parse(text);
    } else {
      const text = await request.text();
      if (text.length > MAX_BACKUP_BYTES) {
        return NextResponse.json({ error: "Arquivo excede o limite de 15 MB." }, { status: 400 });
      }
      rawJson = JSON.parse(text);
    }
  } catch {
    return NextResponse.json({ error: "Arquivo JSON inválido ou corrompido." }, { status: 400 });
  }

  const parsed = backupSchema.safeParse(rawJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: `Formato de backup inválido (${firstIssue?.path.join(".") || "raiz"}: ${firstIssue?.message ?? "dados incompatíveis"}).`,
      },
      { status: 400 },
    );
  }

  const { data } = parsed.data;
  const userId = user.id;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const existingInstitutions = await tx.financialInstitution.findMany({ select: { id: true } });
      const validInstitutionIds = new Set(existingInstitutions.map((item) => item.id));

      const personMap = new Map<string, string>();
      const accountMap = new Map<string, string>();
      const categoryMap = new Map<string, string>();
      const paymentMethodMap = new Map<string, string>();
      const entryMap = new Map<string, string>();
      const purchaseMap = new Map<string, string>();

      // 1. People (unique per [userId, code])
      for (const person of data.people) {
        const upserted = await tx.person.upsert({
          where: { userId_code: { userId, code: person.code } },
          update: {
            name: person.name,
            isActive: person.isActive,
          },
          create: {
            userId,
            name: person.name,
            code: person.code,
            isActive: person.isActive,
          },
          select: { id: true },
        });
        personMap.set(person.id, upserted.id);
      }

      // 2. Payment methods (unique per [userId, paymentMethod])
      for (const method of data.paymentMethods) {
        const existingByName = await tx.paymentMethodOption.findUnique({
          where: { userId_name: { userId, name: method.name } },
          select: { id: true, paymentMethod: true },
        });
        const existingByMethod = await tx.paymentMethodOption.findUnique({
          where: { userId_paymentMethod: { userId, paymentMethod: method.paymentMethod } },
          select: { id: true },
        });

        const targetId = existingByMethod?.id ?? existingByName?.id;
        if (targetId) {
          const updated = await tx.paymentMethodOption.update({
            where: { id: targetId },
            data: {
              name:
                existingByName && existingByName.id !== targetId
                  ? `${method.name} (${method.paymentMethod})`
                  : method.name,
              behavior: method.behavior,
              paymentMethod: method.paymentMethod,
              requiresInstallments: method.requiresInstallments,
              immediateSettlement: method.immediateSettlement,
              isActive: method.isActive,
            },
            select: { id: true },
          });
          paymentMethodMap.set(method.id, updated.id);
        } else {
          const created = await tx.paymentMethodOption.create({
            data: {
              userId,
              name: method.name,
              behavior: method.behavior,
              paymentMethod: method.paymentMethod,
              requiresInstallments: method.requiresInstallments,
              immediateSettlement: method.immediateSettlement,
              isActive: method.isActive,
            },
            select: { id: true },
          });
          paymentMethodMap.set(method.id, created.id);
        }
      }

      // 3. Categories (roots first, then children)
      const orderedCategories = [
        ...data.categories.filter((cat) => !cat.parentCategoryId),
        ...data.categories.filter((cat) => Boolean(cat.parentCategoryId)),
      ];

      for (const category of orderedCategories) {
        const mappedParentId = category.parentCategoryId
          ? categoryMap.get(category.parentCategoryId) ?? null
          : null;

        const existing = await tx.category.findFirst({
          where: {
            userId,
            name: category.name,
            type: category.type,
            parentCategoryId: mappedParentId,
          },
          select: { id: true },
        });

        if (existing) {
          const updated = await tx.category.update({
            where: { id: existing.id },
            data: {
              color: category.color ?? null,
              icon: category.icon ?? null,
              isEssential: category.isEssential,
              isActive: category.isActive,
            },
            select: { id: true },
          });
          categoryMap.set(category.id, updated.id);
        } else {
          const created = await tx.category.create({
            data: {
              userId,
              name: category.name,
              type: category.type,
              color: category.color ?? null,
              icon: category.icon ?? null,
              parentCategoryId: mappedParentId,
              isEssential: category.isEssential,
              isActive: category.isActive,
            },
            select: { id: true },
          });
          categoryMap.set(category.id, created.id);
        }
      }

      // 4. Financial accounts
      for (const account of data.accounts) {
        const mappedOwnerPersonId = account.ownerPersonId
          ? personMap.get(account.ownerPersonId) ?? null
          : null;
        const safeInstitutionId =
          account.institutionId && validInstitutionIds.has(account.institutionId)
            ? account.institutionId
            : null;

        const existingById = await tx.financialAccount.findFirst({
          where: { id: account.id, userId },
          select: { id: true },
        });
        const existingByNatural =
          existingById ??
          (await tx.financialAccount.findFirst({
            where: {
              userId,
              name: account.name,
              type: account.type,
              ownerPersonId: mappedOwnerPersonId,
            },
            select: { id: true },
          }));

        if (existingByNatural) {
          const updated = await tx.financialAccount.update({
            where: { id: existingByNatural.id },
            data: {
              name: account.name,
              type: account.type,
              institutionId: safeInstitutionId,
              ownerPersonId: mappedOwnerPersonId,
              isShared: account.isShared,
              currency: account.currency,
              initialBalance: account.initialBalance,
              creditLimit: account.creditLimit,
              closingDay: account.closingDay ?? null,
              dueDay: account.dueDay ?? null,
              isActive: account.isActive,
            },
            select: { id: true },
          });
          accountMap.set(account.id, updated.id);
        } else {
          const created = await tx.financialAccount.create({
            data: {
              userId,
              name: account.name,
              type: account.type,
              institutionId: safeInstitutionId,
              ownerPersonId: mappedOwnerPersonId,
              isShared: account.isShared,
              currency: account.currency,
              initialBalance: account.initialBalance,
              creditLimit: account.creditLimit,
              closingDay: account.closingDay ?? null,
              dueDay: account.dueDay ?? null,
              isActive: account.isActive,
            },
            select: { id: true },
          });
          accountMap.set(account.id, created.id);
        }
      }

      // 5. Financial entries (scoped by userId)
      let importedEntries = 0;
      for (const entry of data.entries) {
        const mappedPersonId = personMap.get(entry.personId);
        const mappedAccountId = accountMap.get(entry.accountId);
        const mappedCategoryId = entry.categoryId ? categoryMap.get(entry.categoryId) ?? null : null;

        if (!mappedPersonId || !mappedAccountId) {
          continue;
        }

        const existing = await tx.financialEntry.findFirst({
          where: { id: entry.id, userId },
          select: { id: true },
        });

        if (existing) {
          await tx.financialEntry.update({
            where: { id: existing.id },
            data: {
              type: entry.type,
              description: entry.description,
              amount: entry.amount,
              eventDate: entry.eventDate,
              competenceDate: entry.competenceDate,
              personId: mappedPersonId,
              accountId: mappedAccountId,
              categoryId: mappedCategoryId,
              paymentMethod: entry.paymentMethod,
              settlementStatus: entry.settlementStatus,
              frequencyProfile: entry.frequencyProfile,
              isInstallment: entry.isInstallment,
              notes: entry.notes ?? null,
              origin: entry.origin,
              deletedAt: entry.deletedAt,
            },
          });
          entryMap.set(entry.id, existing.id);
        } else {
          const created = await tx.financialEntry.create({
            data: {
              userId,
              type: entry.type,
              description: entry.description,
              amount: entry.amount,
              eventDate: entry.eventDate,
              competenceDate: entry.competenceDate,
              personId: mappedPersonId,
              accountId: mappedAccountId,
              categoryId: mappedCategoryId,
              paymentMethod: entry.paymentMethod,
              settlementStatus: entry.settlementStatus,
              frequencyProfile: entry.frequencyProfile,
              isInstallment: entry.isInstallment,
              notes: entry.notes ?? null,
              origin: entry.origin,
              deletedAt: entry.deletedAt,
            },
            select: { id: true },
          });
          entryMap.set(entry.id, created.id);
        }
        importedEntries += 1;
      }

      // 6. Installment purchases
      let importedPurchases = 0;
      for (const purchase of data.purchases) {
        const mappedPersonId = personMap.get(purchase.personId);
        const mappedAccountId = accountMap.get(purchase.accountId);
        const mappedCategoryId = categoryMap.get(purchase.categoryId);

        if (!mappedPersonId || !mappedAccountId || !mappedCategoryId) {
          continue;
        }

        const existing = await tx.installmentPurchase.findFirst({
          where: { id: purchase.id, userId },
          select: { id: true },
        });

        if (existing) {
          await tx.installmentPurchase.update({
            where: { id: existing.id },
            data: {
              description: purchase.description,
              totalAmount: purchase.totalAmount,
              installmentCount: purchase.installmentCount,
              installmentAmount: purchase.installmentAmount,
              purchaseDate: purchase.purchaseDate,
              notes: purchase.notes ?? null,
              personId: mappedPersonId,
              accountId: mappedAccountId,
              categoryId: mappedCategoryId,
            },
          });
          purchaseMap.set(purchase.id, existing.id);
        } else {
          const created = await tx.installmentPurchase.create({
            data: {
              userId,
              description: purchase.description,
              totalAmount: purchase.totalAmount,
              installmentCount: purchase.installmentCount,
              installmentAmount: purchase.installmentAmount,
              purchaseDate: purchase.purchaseDate,
              notes: purchase.notes ?? null,
              personId: mappedPersonId,
              accountId: mappedAccountId,
              categoryId: mappedCategoryId,
            },
            select: { id: true },
          });
          purchaseMap.set(purchase.id, created.id);
        }
        importedPurchases += 1;
      }

      // 7. Installments
      let importedInstallments = 0;
      for (const installment of data.installments) {
        const mappedPurchaseId = purchaseMap.get(installment.installmentPurchaseId);
        const mappedEntryId = entryMap.get(installment.financialEntryId);

        if (!mappedPurchaseId || !mappedEntryId) {
          continue;
        }

        const existing = await tx.installment.findFirst({
          where: {
            OR: [
              { id: installment.id, userId },
              { financialEntryId: mappedEntryId, userId },
              { installmentPurchaseId: mappedPurchaseId, number: installment.number, userId },
            ],
          },
          select: { id: true },
        });

        if (existing) {
          await tx.installment.update({
            where: { id: existing.id },
            data: {
              installmentPurchaseId: mappedPurchaseId,
              financialEntryId: mappedEntryId,
              number: installment.number,
              amount: installment.amount,
              dueDate: installment.dueDate,
              competenceDate: installment.competenceDate,
              status: installment.status,
            },
          });
        } else {
          await tx.installment.create({
            data: {
              userId,
              installmentPurchaseId: mappedPurchaseId,
              financialEntryId: mappedEntryId,
              number: installment.number,
              amount: installment.amount,
              dueDate: installment.dueDate,
              competenceDate: installment.competenceDate,
              status: installment.status,
            },
          });
        }
        importedInstallments += 1;
      }

      // 8. Support tickets
      let importedTickets = 0;
      for (const ticket of data.supportTickets) {
        const existing = await tx.supportTicket.findFirst({
          where: { id: ticket.id, userId },
          select: { id: true },
        });

        if (existing) {
          await tx.supportTicket.update({
            where: { id: existing.id },
            data: {
              type: ticket.type,
              description: ticket.description,
              status: ticket.status,
              adminResponse: ticket.adminResponse ?? null,
            },
          });
        } else {
          await tx.supportTicket.create({
            data: {
              userId,
              type: ticket.type,
              description: ticket.description,
              status: ticket.status,
              adminResponse: ticket.adminResponse ?? null,
            },
          });
        }
        importedTickets += 1;
      }

      return {
        people: personMap.size,
        accounts: accountMap.size,
        categories: categoryMap.size,
        paymentMethods: paymentMethodMap.size,
        entries: importedEntries,
        purchases: importedPurchases,
        installments: importedInstallments,
        supportTickets: importedTickets,
      };
    });

    return NextResponse.json({
      success: true,
      message: `Backup importado com sucesso: ${result.entries} lançamentos, ${result.purchases} compras parceladas, ${result.installments} parcelas, ${result.accounts} contas, ${result.categories} categorias, ${result.people} pessoas, ${result.paymentMethods} formas de pagamento e ${result.supportTickets} solicitações.`,
      counts: result,
    });
  } catch (error) {
    console.error("Erro ao importar backup:", error);
    return NextResponse.json(
      { error: "Não foi possível importar o backup. Nenhuma alteração foi salva." },
      { status: 500 },
    );
  }
}
