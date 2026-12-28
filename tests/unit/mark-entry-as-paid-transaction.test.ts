import { EntryOrigin, EntryType, InstallmentStatus, SettlementStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const requireCurrentUserId = vi.fn();
const findFirstEntry = vi.fn();
const txEntryUpdate = vi.fn();
const txInstallmentUpdate = vi.fn();
const transaction = vi.fn(async (callback: (tx: unknown) => Promise<unknown>) =>
  callback({
    financialEntry: { update: txEntryUpdate },
    installment: { update: txInstallmentUpdate },
  }),
);
const revalidatePath = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath,
}));

vi.mock("@/lib/auth/session", () => ({
  requireCurrentUserId,
}));

vi.mock("@/lib/prisma/client", () => ({
  prisma: {
    financialEntry: {
      findFirst: findFirstEntry,
    },
    $transaction: transaction,
  },
}));

describe("markFinancialEntryAsPaidAction (atomic credit payment)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireCurrentUserId.mockResolvedValue("user-1");
  });

  it("atualiza lançamento e parcela de forma atômica em $transaction e revalida relatórios", async () => {
    findFirstEntry.mockResolvedValueOnce({
      id: "entry-card-1",
      type: EntryType.EXPENSE,
      origin: EntryOrigin.INSTALLMENT_GENERATED,
      settlementStatus: SettlementStatus.PENDING,
      installment: { id: "inst-1" },
    });

    const { markFinancialEntryAsPaidAction } = await import(
      "@/features/lancamentos/actions/mark-financial-entry-as-paid"
    );
    const result = await markFinancialEntryAsPaidAction("entry-card-1");

    expect(result.success).toBe(true);
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(txEntryUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "entry-card-1" },
        data: expect.objectContaining({ settlementStatus: SettlementStatus.SETTLED }),
      }),
    );
    expect(txInstallmentUpdate).toHaveBeenCalledWith({
      where: { id: "inst-1" },
      data: { status: InstallmentStatus.SETTLED },
    });
    expect(revalidatePath).toHaveBeenCalledWith("/lancamentos");
    expect(revalidatePath).toHaveBeenCalledWith("/dashboard");
    expect(revalidatePath).toHaveBeenCalledWith("/parcelas");
    expect(revalidatePath).toHaveBeenCalledWith("/relatorios");
  });

  it("não permite marcar lançamento de outro usuário como pago", async () => {
    findFirstEntry.mockResolvedValueOnce(null);

    const { markFinancialEntryAsPaidAction } = await import(
      "@/features/lancamentos/actions/mark-financial-entry-as-paid"
    );
    const result = await markFinancialEntryAsPaidAction("entry-other-user");

    expect(result.success).toBe(false);
    expect(result.errorCode).toBe("ENTRY_NOT_FOUND");
    expect(transaction).not.toHaveBeenCalled();
  });
});
