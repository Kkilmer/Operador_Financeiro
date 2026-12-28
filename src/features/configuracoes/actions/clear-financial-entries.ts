"use server";

import { InstallmentStatus, SettlementStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { errorResult, logServerError } from "@/lib/actions/action-result";
import { requireCurrentUserId } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";

export type ClearEntriesActionState = {
  success: boolean;
  message: string;
  clearedCount?: number;
};

const clearEntriesSchema = z.object({
  scope: z.enum(["all", "pending"]),
  confirmation: z.literal("LIMPAR", {
    errorMap: () => ({ message: 'Digite "LIMPAR" para confirmar a limpeza.' }),
  }),
});

export async function clearFinancialEntriesAction(
  _prevState: ClearEntriesActionState,
  formData: FormData,
): Promise<ClearEntriesActionState> {
  const parsed = clearEntriesSchema.safeParse({
    scope: String(formData.get("scope") ?? ""),
    confirmation: String(formData.get("confirmation") ?? "").trim().toUpperCase(),
  });

  if (!parsed.success) {
    return errorResult('Digite "LIMPAR" para confirmar a limpeza.', "CLEAR_ENTRIES_VALIDATION");
  }

  const userId = await requireCurrentUserId();
  const where = {
    userId,
    deletedAt: null,
    ...(parsed.data.scope === "pending"
      ? { settlementStatus: SettlementStatus.PENDING }
      : {}),
  };

  try {
    const entries = await prisma.financialEntry.findMany({
      where,
      select: { id: true },
    });
    const entryIds = entries.map((entry) => entry.id);

    if (entryIds.length > 0) {
      await prisma.$transaction([
        prisma.financialEntry.updateMany({
          where: { id: { in: entryIds }, userId },
          data: { deletedAt: new Date() },
        }),
        prisma.installment.updateMany({
          where: {
            userId,
            status: InstallmentStatus.OPEN,
            financialEntryId: { in: entryIds },
          },
          data: { status: InstallmentStatus.CANCELED },
        }),
      ]);
    }

    for (const path of ["/dashboard", "/lancamentos", "/parcelas", "/relatorios", "/configuracoes"]) {
      revalidatePath(path);
    }

    const scopeLabel = parsed.data.scope === "all" ? "Todos os lançamentos" : "Lançamentos pendentes";

    return {
      success: true,
      message: `${scopeLabel} foram limpos (${entryIds.length}). Contas, categorias e formas de pagamento foram preservadas.`,
      clearedCount: entryIds.length,
    };
  } catch (error) {
    logServerError("settings.clearEntries", error, { userId, scope: parsed.data.scope });
    return errorResult(
      "Não foi possível limpar os lançamentos agora. Tente novamente.",
      "CLEAR_ENTRIES_FAILED",
    );
  }
}
