import { requireCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma/client";
import { SupportTicketForm } from "@/features/support/components/support-ticket-form";
import { SupportTicketsList } from "@/features/support/components/support-tickets-list";

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Fortaleza",
  }).format(date);
}

export default async function SupportPage() {
  const user = await requireCurrentUser();

  const tickets = await prisma.supportTicket.findMany({
    where: { userId: user.id },
    orderBy: [{ createdAt: "desc" }],
    select: {
      id: true,
      type: true,
      status: true,
      description: true,
      adminResponse: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return (
    <main className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-zinc-800/90 bg-gradient-to-br from-zinc-900 via-zinc-950 to-zinc-950 px-5 py-6 shadow-panel sm:px-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-indigo-500/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
        />
        <div className="relative space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-indigo-300">
            Suporte
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">Solicitações</h1>
          <p className="max-w-3xl text-sm leading-6 text-zinc-400">
            Registre melhorias, bugs ou uma conversa direta com o administrador. Você acompanha apenas o que enviou.
          </p>
        </div>
      </div>

      <SupportTicketForm />

      <SupportTicketsList
        emptyMessage="Você ainda não enviou nenhuma solicitação."
        tickets={tickets.map((ticket) => ({
          id: ticket.id,
          type: ticket.type,
          status: ticket.status,
          description: ticket.description,
          adminResponse: ticket.adminResponse,
          createdAtLabel: formatDate(ticket.createdAt),
          updatedAtLabel: formatDate(ticket.updatedAt),
        }))}
      />
    </main>
  );
}
