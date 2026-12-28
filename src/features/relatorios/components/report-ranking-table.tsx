import { EmptyState } from "@/components/ui/empty-state";
import { SectionCard } from "@/components/ui/section-card";
import { ReportRankingRow } from "@/features/relatorios/types/report.types";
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
import { formatCurrency } from "@/lib/utils/currency";

export function ReportRankingTable({
  title,
  description,
  rows,
}: {
  title: string;
  description: string;
  rows: ReportRankingRow[];
}) {
  return (
    <SectionCard title={title} description={description}>
      {rows.length === 0 ? (
        <EmptyState
          title="Nenhum gasto encontrado"
          description="Quando houver saídas no período, os maiores gastos aparecerão aqui."
        />
      ) : (
        <div className={reportTableContainer}>
          <table className={reportTable}>
            <thead>
              <tr className={reportTableHead}>
                <th className={reportHeadCell}>Nome</th>
                <th className={reportNumericCell}>Valor</th>
                <th className={reportNumericCell}>Percentual</th>
                <th className={reportNumericCell}>Qtd.</th>
              </tr>
            </thead>
            <tbody className={reportTableBody}>
              {rows.map((row) => (
                <tr key={row.id} className={reportRow}>
                  <td className={reportCell}>
                    <p className={reportLabel}>{row.label}</p>
                    <div className={reportProgress}>
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                        style={{ width: `${Math.min(Math.max(row.percentage, 0), 100)}%` }}
                      />
                    </div>
                  </td>
                  <td className={`${reportNumericCell} font-semibold ${reportValue}`}>
                    {formatCurrency(row.total)}
                  </td>
                  <td className={`${reportNumericCell} ${reportValue}`}>
                    {row.percentage.toFixed(1)}%
                  </td>
                  <td className={`${reportNumericCell} text-zinc-400 tabular-nums`}>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
