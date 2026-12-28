import {
  EntryFrequencyProfile,
  EntryOrigin,
  EntryType,
  PaymentMethod,
  SettlementStatus,
} from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const requireCurrentUserId = vi.fn();
const findManyEntries = vi.fn();
const createEntry = vi.fn();
const updateManyEntries = vi.fn();

vi.mock("@/lib/auth/session", () => ({
  requireCurrentUserId,
}));

vi.mock("@/lib/prisma/client", () => ({
  prisma: {
    financialEntry: {
      findMany: findManyEntries,
      create: createEntry,
      updateMany: updateManyEntries,
    },
  },
}));

describe("ensureFixedEntriesForMonth (credit card billing)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireCurrentUserId.mockResolvedValue("user-1");
    createEntry.mockResolvedValue({ id: "generated-credit-entry" });
    updateManyEntries.mockResolvedValue({ count: 0 });
  });

  it("aplica calculateCreditCardBillingDate ao gerar gasto fixo recorrente no cartão", async () => {
    const template = {
      description: "Apple Cloud",
      amount: 14.9,
      eventDate: new Date(2026, 9, 1), // 01/10/2026
      competenceDate: new Date(2026, 10, 1), // fatura 11/2026 (offset=1)
      personId: "person-1",
      accountId: "card-bradesco",
      categoryId: "category-1",
      paymentMethod: PaymentMethod.CREDIT_SINGLE,
      notes: null,
      account: {
        closingDay: 29,
        dueDay: 5,
      },
    };

    findManyEntries.mockResolvedValueOnce([template]).mockResolvedValueOnce([]);

    const { ensureFixedEntriesForMonth } = await import(
      "@/lib/application/financial-entry/ensure-fixed-entries-for-month"
    );

    await ensureFixedEntriesForMonth("2026-12");

    expect(createEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          userId: "user-1",
          accountId: "card-bradesco",
          eventDate: new Date(2026, 10, 1), // 01/11/2026
          competenceDate: new Date(2026, 11, 1), // fatura 12/2026
          settlementStatus: SettlementStatus.PENDING,
          origin: EntryOrigin.RECURRING_GENERATED,
          frequencyProfile: EntryFrequencyProfile.FIXED,
          type: EntryType.EXPENSE,
        }),
      }),
    );
  });

  it("respeita compra fixa após o fechamento e evita duplicação no mês de destino", async () => {
    const template = {
      description: "Assinatura Pós-Fechamento",
      amount: 29.9,
      eventDate: new Date(2026, 9, 30), // 30/10/2026 (> fechamento 29 -> offset=2)
      competenceDate: new Date(2026, 11, 1), // fatura 12/2026
      personId: "person-1",
      accountId: "card-bradesco",
      categoryId: "category-1",
      paymentMethod: PaymentMethod.CREDIT_SINGLE,
      notes: null,
      account: {
        closingDay: 29,
        dueDay: 5,
      },
    };

    findManyEntries.mockResolvedValueOnce([template]).mockResolvedValueOnce([]);

    const { ensureFixedEntriesForMonth } = await import(
      "@/lib/application/financial-entry/ensure-fixed-entries-for-month"
    );

    await ensureFixedEntriesForMonth("2027-01");

    expect(createEntry).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          eventDate: new Date(2026, 10, 30), // 30/11/2026 (> 29)
          competenceDate: new Date(2027, 0, 1), // fatura 01/2027
        }),
      }),
    );
  });

  it("não duplica quando o template legado gera competência em mês seguinte já existente", async () => {
    const legacyTemplate = {
      description: "Apple Cloud",
      amount: 14.9,
      eventDate: new Date(2026, 9, 1), // 01/10/2026
      competenceDate: new Date(2026, 9, 1), // drift legado (offset=0)
      personId: "person-1",
      accountId: "card-bradesco",
      categoryId: "category-1",
      paymentMethod: PaymentMethod.CREDIT_SINGLE,
      notes: null,
      account: {
        closingDay: 29,
        dueDay: 5,
      },
    };

    findManyEntries
      .mockResolvedValueOnce([legacyTemplate])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          description: "Apple Cloud",
          personId: "person-1",
          accountId: "card-bradesco",
          categoryId: "category-1",
          paymentMethod: PaymentMethod.CREDIT_SINGLE,
          type: EntryType.EXPENSE,
          competenceDate: new Date(2026, 11, 1),
        },
      ]);

    const { ensureFixedEntriesForMonth } = await import(
      "@/lib/application/financial-entry/ensure-fixed-entries-for-month"
    );

    await ensureFixedEntriesForMonth("2026-11");

    expect(createEntry).not.toHaveBeenCalled();
  });
});
