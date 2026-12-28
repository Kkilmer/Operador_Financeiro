import { SectionCard } from "@/components/ui/section-card";
import {
  reportCell,
  reportHeadCell,
  reportLabel,
  reportNumericCell,
  reportProgress,
  reportRow,
  reportTable,
  reportTableBody,
  reportTableContainer,
  reportTableHead,
  reportValue,
} from "@/features/relatorios/components/table-styles";
import { ReportPaymentMethodRow } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";

export function ReportPaymentMethods({ rows }: { rows: ReportPaymentMethodRow[] }) {
  return (
    <SectionCard
      title="Formas de pagamento"
      description="Resumo dos gastos por forma de pagamento no período."
    >
      <div className={reportTableContainer}>
        <table className={reportTable}>
          <thead>
            <tr className={reportTableHead}>
              <th className={reportHeadCell}>Forma</th>
              <th className={reportNumericCell}>Valor</th>
              <th className={reportNumericCell}>Qtd.</th>
              <th className={reportNumericCell}>Percentual</th>
            </tr>
          </thead>
          <tbody className={reportTableBody}>
            {rows.map((row) => (
              <tr key={row.paymentMethod} className={reportRow}>
                <td className={reportCell}>
                  <p className={reportLabel}>{row.label}</p>
                  <div className={reportProgress}>
                    <div
                      className="h-full rounded-full bg-sky-400/80"
                      style={{ width: `${Math.min(Math.max(row.percentage, 0), 100)}%` }}
                    />
                  </div>
                </td>
                <td className={`${reportNumericCell} font-semibold ${reportValue}`}>
                  {formatCurrency(row.total)}
                </td>
                <td className={`${reportNumericCell} ${reportValue}`}>{row.count}</td>
                <td className={`${reportNumericCell} text-zinc-300 tabular-nums`}>
                  {row.percentage.toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
