import { SubmitButton } from "@/features/lancamentos/components/submit-button";

type MonthFilterFormProps = {
  selectedMonth: string;
  dark?: boolean;
};

export function MonthFilterForm({ selectedMonth, dark = false }: MonthFilterFormProps) {
  return (
    <form className="flex flex-wrap items-end gap-3" method="get">
      <label className="flex flex-col gap-2 text-sm">
        <span className={dark ? "font-medium text-slate-200" : "font-medium text-slate-600"}>
          Mês de referência
        </span>
        <input
          type="month"
          name="month"
          defaultValue={selectedMonth}
          className={
            dark
              ? "rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-white"
              : "rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700"
          }
        />
      </label>
      <SubmitButton
        label="Aplicar filtro"
        pendingLabel="Aplicando filtro..."
        variant={dark ? "dark" : "light"}
        className="px-4 py-2 text-xs"
      />
    </form>
  );
}
