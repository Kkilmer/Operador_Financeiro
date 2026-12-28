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
import { ReportUserBreakdownRow } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";

export function ReportUserBreakdown({ rows }: { rows: ReportUserBreakdownRow[] }) {
  if (rows.length === 0) {
    return null;
  }

  return (
    <SectionCard
      title="Consolidado por usuário"
      description="Visão administrativa agregada, sem expor dados financeiros privados além do necessário para o relatório."
    >
      <div className={reportTableContainer}>
        <table className={reportTable}>
          <thead>
            <tr className={reportTableHead}>
              <th className={reportHeadCell}>Usuário</th>
              <th className={reportNumericCell}>Entradas</th>
              <th className={reportNumericCell}>Saídas</th>
              <th className={reportNumericCell}>Guardado</th>
              <th className={reportNumericCell}>Resultado</th>
              <th className={reportNumericCell}>Qtd.</th>
            </tr>
          </thead>
          <tbody className={reportTableBody}>
            {rows.map((row) => (
              <tr key={row.userId} className={reportRow}>
                <td className={reportCell}>
                  <p className={reportLabel}>{row.userName}</p>
                  <p className="mt-1 text-xs text-zinc-500">{row.userEmail}</p>
                </td>
                <td className={`${reportNumericCell} text-emerald-300 tabular-nums`}>
                  {formatCurrency(row.income)}
                </td>
                <td className={`${reportNumericCell} text-rose-300 tabular-nums`}>
                  {formatCurrency(row.expense)}
                </td>
                <td className={`${reportNumericCell} text-sky-300 tabular-nums`}>
                  {formatCurrency(row.saved)}
                </td>
                <td className={`${reportNumericCell} font-semibold ${reportValue}`}>
                  {formatCurrency(row.netResult)}
                </td>
                <td className={`${reportNumericCell} text-zinc-400 tabular-nums`}>
                  {row.entryCount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}
