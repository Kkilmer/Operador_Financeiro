import { EmptyState } from "@/components/ui/empty-state";
import { SectionCard } from "@/components/ui/section-card";
import {
  reportCell,
  reportHeadCell,
  reportLabel,
  reportNumericCell,
  reportRow,
  reportTable,
  reportTableBody,
  reportTableContainer,
  reportTableHead,
  reportValue,
} from "@/features/relatorios/components/table-styles";
import { ReportAccountRow } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";

export function ReportAccounts({ rows }: { rows: ReportAccountRow[] }) {
  return (
    <SectionCard
      title="Contas e cartões"
      description="Contas e cartões com maior valor movimentado no período."
    >
      {rows.length === 0 ? (
        <EmptyState
          title="Nenhuma conta movimentada"
          description="Quando houver movimentações no período, elas aparecerão agrupadas por conta ou cartão."
        />
      ) : (
        <div className={reportTableContainer}>
          <table className={reportTable}>
            <thead>
              <tr className={reportTableHead}>
                <th className={reportHeadCell}>Conta/Cartão</th>
                <th className={`${reportCell} text-right`}>Valor movimentado</th>
                <th className={reportNumericCell}>Qtd.</th>
                <th className={`${reportCell} text-right`}>Total em parcelas</th>
              </tr>
            </thead>
            <tbody className={reportTableBody}>
              {rows.map((row) => (
                <tr key={row.id} className={reportRow}>
                  <td className={`${reportCell} ${reportLabel}`}>{row.label}</td>
                  <td className={`${reportNumericCell} font-semibold ${reportValue}`}>
                    {formatCurrency(row.total)}
                  </td>
                  <td className={`${reportNumericCell} ${reportValue}`}>{row.count}</td>
                  <td className={`${reportNumericCell} text-zinc-400 tabular-nums`}>
                    {formatCurrency(row.installmentTotal)}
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
