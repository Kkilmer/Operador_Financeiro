"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { SectionCard } from "@/components/ui/section-card";
import { ReportEvolutionPoint } from "@/features/relatorios/types/report.types";
import { formatCurrency } from "@/lib/utils/currency";

const names: Record<string, string> = {
  income: "Entradas",
  expense: "Saídas",
  balance: "Saldo",
};

export function ReportEvolutionChart({ data }: { data: ReportEvolutionPoint[] }) {
  return (
    <SectionCard
      title="Evolução financeira"
      description="Acompanhe entradas, saídas e saldo acumulado dentro do período."
    >
      <div className="h-80 w-full rounded-2xl border border-zinc-800 bg-zinc-950/50 p-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ left: 0, right: 16, top: 12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#3f3f46" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#a1a1aa", fontSize: 12 }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#a1a1aa", fontSize: 12 }}
              tickFormatter={(value) => formatCurrency(Number(value)).replace("R$", "").trim()}
              width={72}
            />
            <Tooltip
              formatter={(value, name) => [
                formatCurrency(Number(value)),
                names[String(name)] ?? String(name),
              ]}
              labelClassName="font-medium text-zinc-100"
              contentStyle={{
                borderRadius: "16px",
                border: "1px solid #3f3f46",
                backgroundColor: "#18181b",
                color: "#f4f4f5",
                boxShadow: "0 16px 40px rgba(0, 0, 0, 0.45)",
              }}
            />
            <Legend
              formatter={(value) => names[String(value)] ?? String(value)}
              wrapperStyle={{ color: "#d4d4d8", fontSize: "12px" }}
            />
            <Line type="monotone" dataKey="income" stroke="#34d399" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="expense" stroke="#fb7185" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
            <Line type="monotone" dataKey="balance" stroke="#818cf8" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </SectionCard>
  );
}
