import { EmptyState } from "@/components/ui/empty-state";
import { SectionCard } from "@/components/ui/section-card";
import { ReportRankingRow } from "@/features/relatorios/types/report.types";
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
                <th className={reportCell}>Nome</th>
                <th className={`${reportCell} text-right`}>Valor</th>
                <th className={`${reportCell} text-right`}>Percentual</th>
                <th className="py-3.5 pl-4 text-right">Qtd.</th>
              </tr>
            </thead>
            <tbody className={reportTableBody}>
              {rows.map((row) => (
                <tr key={row.id} className={reportRow}>
                  <td className={reportCell}>
                    <p className={reportLabel}>{row.label}</p>
                    <div className="mt-2 h-1 w-full max-w-40 overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400"
                        style={{ width: `${Math.min(Math.max(row.percentage, 0), 100)}%` }}
                      />
                    </div>
                  </td>
                  <td className={`${reportCell} text-right font-semibold ${reportValue}`}>
                    {formatCurrency(row.total)}
                  </td>
                  <td className={`${reportCell} text-right ${reportValue}`}>
                    {row.percentage.toFixed(1)}%
                  </td>
                  <td className="py-3.5 pl-4 text-right text-zinc-400 tabular-nums">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
