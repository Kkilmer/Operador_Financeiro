"use client";

import { Children, isValidElement, useState } from "react";

import { StaggeredDropdown, type StaggeredDropdownOption } from "@/components/ui/staggered-dropdown";

import { SubmitButton } from "@/features/lancamentos/components/submit-button";
import {
  ReportQueryParams,
  ReportScope,
  ReportUserOption,
  reportPeriodTypes,
  ReportPeriodType,
} from "@/features/relatorios/types/report.types";

const periodLabels: Record<ReportPeriodType, string> = {
  monthly: "Mensal",
  bimonthly: "Bimestral",
  quarterly: "Trimestral",
  semiannual: "Semestral",
  annual: "Anual",
  custom: "Personalizado",
};

const months = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

function isPeriodType(value?: string): value is ReportPeriodType {
  return reportPeriodTypes.includes(value as ReportPeriodType);
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-2 text-sm">
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
        {label}
      </span>
      {children}
    </label>
  );
}

function extractOptionsFromChildren(children: React.ReactNode): StaggeredDropdownOption[] {
  const result: StaggeredDropdownOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement<{ value?: string | number; children?: React.ReactNode }>(child)) {
      return;
    }
    if (child.type === "option") {
      result.push({
        value: String(child.props.value ?? ""),
        label: String(child.props.children ?? ""),
      });
    } else if (child.props.children) {
      result.push(...extractOptionsFromChildren(child.props.children));
    }
  });
  return result;
}

function Select({
  name,
  value,
  defaultValue,
  onChange,
  children,
}: {
  name: string;
  value?: string;
  defaultValue?: string;
  onChange?: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  children: React.ReactNode;
}) {
  const options = extractOptionsFromChildren(children);
  return (
    <StaggeredDropdown
      name={name}
      ariaLabel={name}
      value={value}
      defaultValue={defaultValue}
      options={options}
      buttonClassName="h-11 rounded-xl"
      onChange={(nextValue) => {
        if (onChange) {
          onChange({ target: { value: nextValue, name } } as React.ChangeEvent<HTMLSelectElement>);
        }
      }}
    />
  );
}

function TextInput({
  name,
  type = "text",
  defaultValue,
}: {
  name: string;
  type?: string;
  defaultValue?: string;
}) {
  return (
    <input
      name={name}
      type={type}
      defaultValue={defaultValue}
      className="h-11 w-full rounded-xl border border-zinc-800 bg-zinc-950/60 px-4 text-sm text-zinc-200 outline-none transition hover:border-zinc-700 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20"
    />
  );
}

export function ReportFilters({
  query,
  scope,
  availableUsers,
  isAdmin,
}: {
  query: ReportQueryParams;
  scope: ReportScope;
  availableUsers: ReportUserOption[];
  isAdmin: boolean;
}) {
  const now = new Date();
  const [periodType, setPeriodType] = useState<ReportPeriodType>(
    isPeriodType(query.periodType) ? query.periodType : "monthly",
  );
  const [scopeType, setScopeType] = useState(scope.type);
  const selectedYear = query.year ?? String(now.getFullYear());
  const years = Array.from({ length: 9 }, (_, index) => now.getFullYear() - 5 + index);

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"
      />
      <div className="mb-5">
        <h2 className="text-lg font-semibold tracking-tight text-zinc-100">Filtros do relatório</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Escolha o período e gere uma visão consolidada sem misturar dados entre usuários.
        </p>
      </div>

      <form method="get" className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Tipo de período">
            <Select
              name="periodType"
              value={periodType}
              onChange={(event) => setPeriodType(event.target.value as ReportPeriodType)}
            >
              {reportPeriodTypes.map((type) => (
                <option key={type} value={type}>
                  {periodLabels[type]}
                </option>
              ))}
            </Select>
          </Field>

          {periodType !== "custom" ? (
            <Field label="Ano">
              <Select name="year" defaultValue={selectedYear}>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          {periodType === "monthly" ? (
            <Field label="Mês">
              <Select name="month" defaultValue={query.month ?? String(now.getMonth() + 1)}>
                {months.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          {periodType === "bimonthly" ? (
            <Field label="Bimestre">
              <Select name="bimester" defaultValue={query.bimester ?? "1"}>
                {Array.from({ length: 6 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1}º bimestre
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          {periodType === "quarterly" ? (
            <Field label="Trimestre">
              <Select name="quarter" defaultValue={query.quarter ?? "1"}>
                {Array.from({ length: 4 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1}º trimestre
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}

          {periodType === "semiannual" ? (
            <Field label="Semestre">
              <Select name="semester" defaultValue={query.semester ?? "1"}>
                <option value="1">1º semestre</option>
                <option value="2">2º semestre</option>
              </Select>
            </Field>
          ) : null}

          {periodType === "custom" ? (
            <>
              <Field label="Data inicial">
                <TextInput name="startDate" type="date" defaultValue={query.startDate} />
              </Field>
              <Field label="Data final">
                <TextInput name="endDate" type="date" defaultValue={query.endDate} />
              </Field>
            </>
          ) : null}

          {isAdmin ? (
            <Field label="Escopo">
              <Select
                name="scope"
                value={scopeType}
                onChange={(event) => setScopeType(event.target.value as typeof scopeType)}
              >
                <option value="mine">Meu relatório</option>
                <option value="user">Usuário específico</option>
                <option value="all">Todos os usuários</option>
              </Select>
            </Field>
          ) : null}

          {isAdmin && scopeType === "user" ? (
            <Field label="Usuário">
              <Select name="targetUserId" defaultValue={scope.selectedUserId ?? availableUsers[0]?.id}>
                {availableUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} - {user.email}
                  </option>
                ))}
              </Select>
            </Field>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton label="Gerar relatório" pendingLabel="Gerando relatório..." />
          <a
            href="/relatorios"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/60 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-100"
          >
            Limpar filtros
          </a>
        </div>
      </form>
    </section>
  );
}
