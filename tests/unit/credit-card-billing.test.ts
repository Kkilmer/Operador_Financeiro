import { PaymentMethod } from "@prisma/client";
import { describe, expect, it } from "vitest";

import {
  calculateCreditCardBillingDate,
  calculateInvoiceDueDate,
  isCreditCardPaymentMethod,
  requireCreditCardBillingConfig,
} from "@/lib/application/financial-entry/credit-card-billing";

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

describe("calculateCreditCardBillingDate", () => {
  it("calcula a fatura usando fechamento 29 e vencimento 05", () => {
    const cases = [
      { purchaseDate: new Date(2026, 4, 28), billingMonth: "2026-06", dueDate: "2026-06-05" },
      { purchaseDate: new Date(2026, 4, 29), billingMonth: "2026-06", dueDate: "2026-06-05" },
      { purchaseDate: new Date(2026, 4, 30), billingMonth: "2026-07", dueDate: "2026-07-05" },
      { purchaseDate: new Date(2026, 4, 31), billingMonth: "2026-07", dueDate: "2026-07-05" },
    ];

    expect(
      cases.map((testCase) => {
        const result = calculateCreditCardBillingDate({
          purchaseDate: testCase.purchaseDate,
          closingDay: 29,
          dueDay: 5,
        });

        return {
          billingMonth: result.billingMonth,
          dueDate: dateKey(result.dueDate),
        };
      }),
    ).toEqual(cases.map(({ billingMonth, dueDate }) => ({ billingMonth, dueDate })));
  });

  it("mantém a sequência de parcelas mês a mês a partir da primeira fatura correta", () => {
    const installments = [0, 1, 2].map((installmentOffset) =>
      calculateCreditCardBillingDate({
        purchaseDate: new Date(2026, 4, 30),
        closingDay: 29,
        dueDay: 5,
        installmentOffset,
      }),
    );

    expect(installments.map((installment) => installment.billingMonth)).toEqual([
      "2026-07",
      "2026-08",
      "2026-09",
    ]);
    expect(installments.map((installment) => dateKey(installment.dueDate))).toEqual([
      "2026-07-05",
      "2026-08-05",
      "2026-09-05",
    ]);
  });

  it("identifica apenas métodos de cartão de crédito como crédito", () => {
    expect(isCreditCardPaymentMethod(PaymentMethod.CREDIT_SINGLE)).toBe(true);
    expect(isCreditCardPaymentMethod(PaymentMethod.CREDIT_INSTALLMENT)).toBe(true);
    expect(isCreditCardPaymentMethod(PaymentMethod.PIX)).toBe(false);
    expect(isCreditCardPaymentMethod(PaymentMethod.DEBIT)).toBe(false);
    expect(isCreditCardPaymentMethod(PaymentMethod.CASH)).toBe(false);
  });

  it("exige fechamento e vencimento para cartão de crédito", () => {
    expect(() => requireCreditCardBillingConfig({ closingDay: 29, dueDay: null })).toThrow(
      "Configure o fechamento e o vencimento do cartão antes de lançar compras no crédito.",
    );
  });

  it("trata corretamente virada de ano (dezembro e janeiro)", () => {
    const decBeforeClose = calculateCreditCardBillingDate({
      purchaseDate: new Date(2026, 11, 29),
      closingDay: 29,
      dueDay: 5,
    });
    const decAfterClose = calculateCreditCardBillingDate({
      purchaseDate: new Date(2026, 11, 30),
      closingDay: 29,
      dueDay: 5,
    });
    const janPurchase = calculateCreditCardBillingDate({
      purchaseDate: new Date(2027, 0, 15),
      closingDay: 29,
      dueDay: 5,
    });

    expect(decBeforeClose.billingMonth).toBe("2027-01");
    expect(dateKey(decBeforeClose.dueDate)).toBe("2027-01-05");
    expect(decAfterClose.billingMonth).toBe("2027-02");
    expect(dateKey(decAfterClose.dueDate)).toBe("2027-02-05");
    expect(janPurchase.billingMonth).toBe("2027-02");
    expect(dateKey(janPurchase.dueDate)).toBe("2027-02-05");
  });

  it("trata fevereiro em ano comum e em ano bissexto com fechamento 30/31", () => {
    const nonLeapClose = calculateCreditCardBillingDate({
      purchaseDate: new Date(2026, 1, 28),
      closingDay: 30,
      dueDay: 2,
    });
    const leapBeforeClose = calculateCreditCardBillingDate({
      purchaseDate: new Date(2028, 1, 28),
      closingDay: 30,
      dueDay: 2,
    });
    const leapOnEffectiveClose = calculateCreditCardBillingDate({
      purchaseDate: new Date(2028, 1, 29),
      closingDay: 30,
      dueDay: 2,
    });
    const dueOn31InFeb = calculateInvoiceDueDate(new Date(2026, 1, 1), 31);
    const dueOn31InLeapFeb = calculateInvoiceDueDate(new Date(2028, 1, 1), 31);

    expect(nonLeapClose.billingMonth).toBe("2026-03");
    expect(dateKey(nonLeapClose.dueDate)).toBe("2026-03-02");
    expect(leapBeforeClose.billingMonth).toBe("2028-03");
    expect(leapOnEffectiveClose.billingMonth).toBe("2028-03");
    expect(dueOn31InFeb ? dateKey(dueOn31InFeb) : null).toBe("2026-02-28");
    expect(dueOn31InLeapFeb ? dateKey(dueOn31InLeapFeb) : null).toBe("2028-02-29");
  });

  it("calcula corretamente parcelamentos em 2x, 6x e 12x atravessando meses de 28/30/31 dias", () => {
    for (const count of [2, 6, 12]) {
      const results = Array.from({ length: count }, (_, offset) =>
        calculateCreditCardBillingDate({
          purchaseDate: new Date(2026, 4, 30),
          closingDay: 29,
          dueDay: 5,
          installmentOffset: offset,
        }),
      );

      expect(results).toHaveLength(count);
      expect(results[0].billingMonth).toBe("2026-07");
      expect(dateKey(results[0].dueDate)).toBe("2026-07-05");
      if (count === 12) {
        expect(results[11].billingMonth).toBe("2027-06");
        expect(dateKey(results[11].dueDate)).toBe("2027-06-05");
      }
    }
  });
});
