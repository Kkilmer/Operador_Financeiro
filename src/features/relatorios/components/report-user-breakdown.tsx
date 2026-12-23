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
              <th className={reportCell}>Usuário</th>
              <th className={`${reportCell} text-right`}>Entradas</th>
              <th className={`${reportCell} text-right`}>Saídas</th>
              <th className={`${reportCell} text-right`}>Guardado</th>
              <th className={`${reportCell} text-right`}>Resultado</th>
              <th className="py-3.5 pl-4 text-right">Qtd.</th>
            </tr>
          </thead>
          <tbody className={reportTableBody}>
            {rows.map((row) => (
              <tr key={row.userId} className={reportRow}>
                <td className={reportCell}>
                  <p className={reportLabel}>{row.userName}</p>
                  <p className="text-xs text-zinc-500">{row.userEmail}</p>
                </td>
                <td className={`${reportCell} text-right text-emerald-300 tabular-nums`}>
                  {formatCurrency(row.income)}
                </td>
                <td className={`${reportCell} text-right text-rose-300 tabular-nums`}>
                  {formatCurrency(row.expense)}
                </td>
                <td className={`${reportCell} text-right text-sky-300 tabular-nums`}>
                  {formatCurrency(row.saved)}
                </td>
                <td className={`${reportCell} text-right font-semibold ${reportValue}`}>
                  {formatCurrency(row.netResult)}
                </td>
                <td className="py-3.5 pl-4 text-right text-zinc-400 tabular-nums">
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
