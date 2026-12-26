import Link from 'next/link';
import type { UserRole } from '@prisma/client';

import { db } from '@/lib/db';
import { crmDayWindow } from '@/lib/crm-day';
import { leadAccessWhere } from '@/lib/lead-access';
import { leadRiskQueries } from '@/lib/lead-risk';

type TodayCard = {
  key: string;
  count: number;
  label: string;
  hint: string;
  href: string;
};

const riskCards: Array<{
  key: 'unassigned' | 'firstContact' | 'overdueFollowUp' | 'stalled';
  label: string;
  hint: string;
}> = [
  {
    key: 'unassigned',
    label: 'Sem responsável',
    hint: 'Leads esperando distribuição',
  },
  {
    key: 'firstContact',
    label: 'Primeiro contato pendente',
    hint: 'Responder em até 15 minutos',
  },
  {
    key: 'overdueFollowUp',
    label: 'Acompanhamentos vencidos',
    hint: 'Follow-ups que passaram do prazo',
  },
  {
    key: 'stalled',
    label: 'Parados há 48 h',
    hint: 'Sem contato concluído há 2 dias',
  },
];

/**
 * Painel "Hoje" da Central: só números e rótulos, um cartão por prioridade.
 * Cada cartão abre a lista de leads já filtrada — os nomes vivem na lista,
 * nunca despejados na tela inicial.
 */
export async function TodayPanel({ user }: { user: { id: string; role: UserRole } }) {
  const now = new Date();
  const queries = leadRiskQueries(user, now);
  const { today, tomorrow } = crmDayWindow(now);

  const [riskCounts, dueToday] = await Promise.all([
    Promise.all(
      riskCards
        .filter((card) => queries[card.key])
        .map(async (card) => ({
          key: card.key,
          label: card.label,
          hint: card.hint,
          href: `/admin/leads?risk=${card.key}`,
          count: await db.lead.count({ where: queries[card.key] }),
        })),
    ),
    db.leadActivity.count({
      where: {
        lead: leadAccessWhere(user),
        completedAt: null,
        dueAt: { gte: today, lt: tomorrow },
      },
    }),
  ]);

  const cards: TodayCard[] = [
    ...riskCounts,
    {
      key: 'dueToday',
      label: 'Follow-ups para hoje',
      hint: 'Retornos marcados para hoje',
      href: '/admin/agenda',
      count: dueToday,
    },
  ];
  const totalPending = cards.reduce((sum, card) => sum + card.count, 0);

  return (
    <section className="admin-card today-panel" aria-label="Prioridades de hoje">
      <div className="head">
        <div>
          <div className="eyebrow">Hoje</div>
          <h2>
            {totalPending > 0
              ? `${totalPending} ${totalPending === 1 ? 'item precisa' : 'itens precisam'} de você`
              : 'Tudo em dia por aqui'}
          </h2>
          <p>
            {totalPending > 0
              ? 'Toque num cartão para abrir a fila já filtrada e trabalhar nela.'
              : 'Nenhuma prioridade pendente agora. Novos leads e prazos aparecem aqui.'}
          </p>
        </div>
        <Link href="/admin/agenda">Abrir agenda</Link>
      </div>
      <div className="today-grid">
        {cards.map((card) => (
          <Link
            key={card.key}
            className={`today-card${card.count === 0 ? ' is-zero' : ''}`}
            href={card.href}
          >
            <b>{card.count}</b>
            <span>{card.label}</span>
            <small>{card.hint}</small>
          </Link>
        ))}
      </div>
    </section>
  );
}
