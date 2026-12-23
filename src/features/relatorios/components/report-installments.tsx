import { EmptyState } from "@/components/ui/empty-state";
import { SectionCard } from "@/components/ui/section-card";
import {
  reportCell,
  reportLabel,
  reportRow,
  reportTable,
  reportTableBody,
  reportTableContainer,
  reportTableHead,
  reportValue,
} from "@/features/relatorios/components/table-styles";
import { FinancialReport } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";

export function ReportInstallments({ installments }: { installments: FinancialReport["installments"] }) {
  return (
    <SectionCard
      title="Parcelas"
      description="Resumo das parcelas do período, usando os dados persistidos de cada compra parcelada."
    >
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/50 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
            Total parcelado
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums text-zinc-100">
            {formatCurrency(installments.totalAmount)}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300">
            Pago
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums text-emerald-300">
            {formatCurrency(installments.settledAmount)}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-300">
            Pendente
          </p>
          <p className="mt-2 text-xl font-semibold tabular-nums text-amber-300">
            {formatCurrency(installments.pendingAmount)}
          </p>
        </div>
      </div>

      {installments.purchases.length === 0 ? (
        <EmptyState
          title="Nenhuma parcela no período"
          description="Compras parceladas aparecerão aqui quando houver parcelas dentro do período selecionado."
        />
      ) : (
        <div className={reportTableContainer}>
          <table className={reportTable}>
            <thead>
              <tr className={reportTableHead}>
                <th className={reportCell}>Compra</th>
                <th className={reportCell}>Conta</th>
                <th className={reportCell}>Categoria</th>
                <th className={`${reportCell} text-right`}>Parcelas no período</th>
                <th className={`${reportCell} text-right`}>Valor</th>
                <th className="py-3.5 pl-4 text-right">Pendente</th>
              </tr>
            </thead>
            <tbody className={reportTableBody}>
              {installments.purchases.map((purchase) => (
                <tr key={purchase.id} className={reportRow}>
                  <td className={`${reportCell} ${reportLabel}`}>{purchase.description}</td>
                  <td className={`${reportCell} ${reportValue}`}>{purchase.accountName}</td>
                  <td className={`${reportCell} ${reportValue}`}>{purchase.categoryName}</td>
                  <td className={`${reportCell} text-right ${reportValue}`}>
                    {purchase.installmentsInPeriod}/{purchase.installmentCount}
                  </td>
                  <td className={`${reportCell} text-right font-semibold ${reportValue}`}>
                    {formatCurrency(purchase.amountInPeriod)}
                  </td>
                  <td className="py-3.5 pl-4 text-right text-amber-300 font-medium tabular-nums">
                    {formatCurrency(purchase.pendingAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
