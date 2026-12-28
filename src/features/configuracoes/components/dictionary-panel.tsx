import {
  ActivateIcon,
  DeactivateIcon,
  EditIcon,
  IncomingStatusIcon,
  MarkAsPaidIcon,
  PaidStatusIcon,
  PendingStatusIcon,
  RemoveIcon,
  ResetPasswordIcon,
  SavedStatusIcon,
  StatusIcon,
  rowActionClass,
} from "@/components/ui/row-action-icons";

type DictionaryEntry = {
  title: string;
  description: string;
};

const sectionGuides: DictionaryEntry[] = [
  {
    title: "Contas e cartões",
    description:
      "Cadastre contas bancárias, carteiras e cartões com titular, instituição, saldo inicial, limite e dias de fechamento/vencimento. Inativar preserve o histórico.",
  },
  {
    title: "Categorias",
    description:
      "Defina categorias de entrada, saída, ambos ou guardado/reserva, com cor e ícone. Use 'Inativar' para esconder uma categoria sem apagar os lançamentos vinculados.",
  },
  {
    title: "Formas de pagamento",
    description:
      "Configure Pix, débito, crédito à vista ou parcelado, dinheiro, transferência e boleto. Parcelamento e liquidação imediata orientam o cálculo das parcelas.",
  },
  {
    title: "Lançamentos",
    description:
      "Registre entradas, saídas e valores guardados. Filtre por mês, tipo, status, conta, categoria e pessoa; use as setas ↑/↓ para reordenar linhas e 'Restaurar ordem' para voltar à ordem original.",
  },
  {
    title: "Parcelas",
    description:
      "Acompanhe compras parceladas, vencimentos e parcelas em aberto. Parcelas pendentes podem ser liquidadas ou canceladas sem excluir a compra.",
  },
  {
    title: "Dashboard e relatórios",
    description:
      "Veja saldo disponível, faturas futuras, fluxo do mês e gráficos de séries temporais. Use os filtros de período e os botões de exportação para analisar os dados.",
  },
  {
    title: "Manutenção",
    description:
      "Baixe um backup JSON completo antes de limpar lançamentos. A limpeza pode atingir todos os lançamentos ou apenas os pendentes; contas, categorias e cadastros são mantidos.",
  },
  {
    title: "Tema claro e escuro",
    description:
      "Use o botão de sol/lua na barra lateral ou no cabeçalho do celular para alternar entre os temas. A preferência fica salva neste navegador.",
  },
];

const iconLegend = [
  { icon: <EditIcon />, tone: "neutral" as const, label: "Editar item" },
  { icon: <RemoveIcon />, tone: "rose" as const, label: "Remover lançamento" },
  { icon: <DeactivateIcon />, tone: "amber" as const, label: "Inativar / Desativar" },
  { icon: <ActivateIcon />, tone: "emerald" as const, label: "Reativar" },
  { icon: <ResetPasswordIcon />, tone: "amber" as const, label: "Resetar senha" },
  { icon: <StatusIcon active />, tone: "emerald" as const, label: "Ativo" },
  { icon: <StatusIcon active={false} />, tone: "slate" as const, label: "Inativo" },
  { icon: <PendingStatusIcon />, tone: "amber" as const, label: "Pendente" },
  { icon: <PaidStatusIcon />, tone: "emerald" as const, label: "Pago" },
  { icon: <IncomingStatusIcon />, tone: "emerald" as const, label: "Recebido" },
  { icon: <SavedStatusIcon />, tone: "sky" as const, label: "Guardado" },
  { icon: <MarkAsPaidIcon />, tone: "emerald" as const, label: "Marcar como pago" },
];

export function DictionaryPanel() {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900">Dicionário de ícones das tabelas</h2>
        <p className="mt-2 text-sm text-slate-600">
          Os ícones ficam sempre lado a lado na mesma linha. Passe o mouse ou toque em cada ícone
          para ver o nome da ação.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {iconLegend.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3"
            >
              <span className={rowActionClass(item.tone, "md")}>{item.icon}</span>
              <span className="text-sm font-medium text-slate-800">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900">Como usar cada área</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {sectionGuides.map((guide) => (
            <article
              key={guide.title}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
            >
              <h3 className="text-sm font-semibold text-slate-900">{guide.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{guide.description}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
