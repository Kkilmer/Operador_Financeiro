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
              <th className={reportCell}>Forma</th>
              <th className={`${reportCell} text-right`}>Valor</th>
              <th className={`${reportCell} text-right`}>Qtd.</th>
              <th className="py-3.5 pl-4 text-right">Percentual</th>
            </tr>
          </thead>
          <tbody className={reportTableBody}>
            {rows.map((row) => (
              <tr key={row.paymentMethod} className={reportRow}>
                <td className={reportCell}>
                  <p className={reportLabel}>{row.label}</p>
                  <div className="mt-2 h-1 w-full max-w-32 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-sky-400/80"
                      style={{ width: `${Math.min(Math.max(row.percentage, 0), 100)}%` }}
                    />
                  </div>
                </td>
                <td className={`${reportCell} text-right font-semibold ${reportValue}`}>
                  {formatCurrency(row.total)}
                </td>
                <td className={`${reportCell} text-right ${reportValue}`}>{row.count}</td>
                <td className="py-3.5 pl-4 text-right text-zinc-300 tabular-nums">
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
