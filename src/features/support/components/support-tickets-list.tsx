import { Badge } from "@/components/ui/badge";
import { getSupportTicketStatusLabel, getSupportTicketTypeLabel } from "@/features/support/constants";

type SupportTicketListItem = {
  id: string;
  type: string;
  status: string;
  description: string;
  adminResponse: string | null;
  createdAtLabel: string;
  updatedAtLabel: string;
};

type SupportTicketsListProps = {
  tickets: SupportTicketListItem[];
  emptyMessage: string;
};

function statusTone(status: string): "emerald" | "amber" | "sky" | "slate" {
  switch (status) {
    case "OPEN":
      return "amber";
    case "IN_REVIEW":
      return "sky";
    case "RESOLVED":
      return "emerald";
    default:
      return "slate";
  }
}

export function SupportTicketsList({ tickets, emptyMessage }: SupportTicketsListProps) {
  if (tickets.length === 0) {
    return (
      <section className="rounded-3xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center text-sm text-zinc-400">
        {emptyMessage}
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-zinc-400">
          Histórico de solicitações
        </h2>
        <span className="h-px flex-1 bg-zinc-800" />
        <span className="text-xs text-zinc-500">{tickets.length}</span>
      </div>

      {tickets.map((ticket) => (
        <article
          key={ticket.id}
          className="rounded-3xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-panel sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="slate">{getSupportTicketTypeLabel(ticket.type)}</Badge>
                <Badge tone={statusTone(ticket.status)}>
                  {getSupportTicketStatusLabel(ticket.status)}
                </Badge>
              </div>
              <p className="max-w-2xl text-sm leading-6 text-zinc-200">{ticket.description}</p>
            </div>

            <div className="text-right text-xs text-zinc-500">
              <p>Criado em {ticket.createdAtLabel}</p>
              <p>Atualizado em {ticket.updatedAtLabel}</p>
            </div>
          </div>

          {ticket.adminResponse ? (
            <div className="mt-4 rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-300">
                Resposta do administrador
              </p>
              <p className="mt-2 text-sm leading-6 text-zinc-200">{ticket.adminResponse}</p>
            </div>
          ) : null}
        </article>
      ))}
    </section>
  );
}
