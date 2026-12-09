import Link from 'next/link';

import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { canViewUnassignedLeads, leadAccessWhere, leadAssignmentWhere } from '@/lib/lead-access';
import { channelFromLead } from '@/lib/lead-channel';
import { isArticleSource } from '@/lib/lead-origin';
import { LeadRiskAlerts } from './leads/LeadRiskAlerts';
import { crmDayWindow } from '@/lib/crm-day';
import { leadNotificationHealth } from '@/lib/lead-notification';
import { retryLeadNotificationsAction } from './integracoes/actions';

export const dynamic = 'force-dynamic';

type LeadMetric = {
  articleSlug: string | null;
  source: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  status: string;
};

function countBy(values: string[]) {
  return Array.from(
    values.reduce((counts, value) => {
      counts.set(value, (counts.get(value) || 0) + 1);
      return counts;
    }, new Map<string, number>()),
  )
    .map(([label, count]) => ({ label, count }))
    .sort((first, second) => second.count - first.count || first.label.localeCompare(second.label))
    .slice(0, 5);
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    NEW: 'Novo',
    CONTACTED: 'Em atendimento',
    QUALIFIED: 'Qualificado',
    VISIT_SCHEDULED: 'Visita agendada',
    WON: 'Ganho',
    LOST: 'Perdido',
  };

  return labels[status] || status;
}

function formatDate(value: Date | null | undefined) {
  if (!value) {
    return '—';
  }

  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(value);
}

function parseRetryNotice(value: string | undefined) {
  if (!value) return null;
  const match = /^tentados-(\d+)-falharam-(\d+)$/.exec(value);
  if (!match) return null;
  return { attempted: Number(match[1]), failed: Number(match[2]) };
}

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{ avisos?: string }>;
} = {}) {
  const user = await requireUser();
  const leadScope = leadAccessWhere(user);
  const { today, tomorrow } = crmDayWindow(new Date());
  const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000);
  const params = searchParams ? await searchParams : {};
  const retryNotice = parseRetryNotice(params.avisos);

  const [
    projects,
    leadCount,
    unassignedCount,
    books,
    recentLeads,
    overdueActivities,
    dueTodayActivities,
    todayContent,
    pendingPublications,
    notifications,
  ] = await Promise.all([
    db.project.count(),
    db.lead.count({ where: leadScope }),
    canViewUnassignedLeads(user.role)
      ? db.lead.count({ where: leadAssignmentWhere(user, 'unassigned') })
      : Promise.resolve(0),
    db.bookIngestion.count(),
    db.lead.findMany({
      where: leadScope,
      select: {
        articleSlug: true,
        source: true,
        utmSource: true,
        utmMedium: true,
        utmCampaign: true,
        status: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 500,
    }),
    db.leadActivity.count({
      where: {
        lead: leadScope,
        completedAt: null,
        dueAt: {
          lt: today,
        },
      },
    }),
    db.leadActivity.count({
      where: {
        lead: leadScope,
        completedAt: null,
        dueAt: {
          gte: today,
          lt: tomorrow,
        },
      },
    }),
    hasPermission(user.role, 'catalog:write')
      ? db.contentPlan.count({ where: { scheduledAt: { gte: today, lt: tomorrow } } })
      : Promise.resolve(0),
    hasPermission(user.role, 'catalog:write')
      ? db.publicationAttempt.count({
          where: { status: { notIn: ['PUBLISHED', 'CANCELED'] } },
        })
      : Promise.resolve(0),
    hasPermission(user.role, 'crm:read') ? leadNotificationHealth(since) : Promise.resolve(null),
  ]);

  const articleLeads = recentLeads.filter(
    (lead: LeadMetric) => Boolean(lead.articleSlug) || isArticleSource(lead.source),
  ).length;
  const channels = countBy(recentLeads.map((lead: LeadMetric) => channelFromLead(lead)));
  const campaigns = countBy(
    recentLeads
      .map((lead: LeadMetric) => lead.utmCampaign?.trim())
      .filter((campaign): campaign is string => Boolean(campaign)),
  );
  const statuses = countBy(recentLeads.map((lead: LeadMetric) => statusLabel(lead.status)));
  const hasOperationalAlerts = overdueActivities > 0 || dueTodayActivities > 0;

  let notificationTitle: string | null = null;
  let lastSentLabel: string | null = null;
  let oldestPendingLabel = '';
  let latestFailureLabel: string | null = null;
  if (notifications) {
    notificationTitle =
      notifications.pending > 0
        ? `${notifications.pending} aviso${notifications.pending === 1 ? '' : 's'} aguardando envio`
        : 'Avisos de novo lead em dia';
    lastSentLabel = notifications.latestSentAt
      ? formatDate(notifications.latestSentAt)
      : 'nenhum registro';
    if (notifications.pending > 0 && notifications.oldestPendingAt) {
      oldestPendingLabel = ` Pendência mais antiga: ${formatDate(notifications.oldestPendingAt)}.`;
    }
    if (notifications.latestFailure) {
      latestFailureLabel = `Última falha: ${formatDate(notifications.latestFailedAt)} — ${notifications.latestFailure}`;
    }
  }
  const retryLabel = retryNotice
    ? `Tentativa de reenvio: ${retryNotice.attempted} aviso${retryNotice.attempted === 1 ? '' : 's'}; ${retryNotice.failed} ainda falhou${retryNotice.failed === 1 ? '' : 'ram'}.`
    : null;

  return (
    <>
      <section className="nexus-welcome">
        <div>
          <div className="eyebrow">SEU PRÓXIMO MOVIMENTO COMEÇA AQUI</div>
          <h1>
            Central <span>Nexus</span>
          </h1>
          <p>Uma visão clara da sua operação. Mais foco em cada oportunidade.</p>
        </div>
        {hasPermission(user.role, 'crm:read') && (
          <Link className="nexus-primary" href="/admin/leads">
            Abrir oportunidades <span aria-hidden="true">↗</span>
          </Link>
        )}
      </section>

      {notifications && notificationTitle && (
        <section className="admin-card">
          <div className="head">
            <div>
              <div className="eyebrow">Avisos de novo lead</div>
              <h2>{notificationTitle}</h2>
            </div>
            <Link href="/admin/integracoes">Ver em Integrações</Link>
          </div>
          <p>
            Último aviso enviado: {lastSentLabel}.{oldestPendingLabel}
          </p>
          {latestFailureLabel && <p role="status">{latestFailureLabel}</p>}
          {retryLabel && <p role="status">{retryLabel}</p>}
          {hasPermission(user.role, 'users:manage') && notifications.pending > 0 && (
            <form action={retryLeadNotificationsAction}>
              <button type="submit" className="btn">
                Reenviar agora
              </button>
            </form>
          )}
        </section>
      )}

      <section className="admin-card">
        <h2>Acessos rápidos</h2>
        <div className="admin-shortcuts">
          <Link href="/admin/minha-conta">Trocar senha ou recuperar acesso</Link>
          {hasPermission(user.role, 'crm:read') && (
            <>
              <Link href="/admin/leads">CRM e leads</Link>
              <Link href="/admin/agenda">Follow-up e agenda</Link>
              {['ADMIN', 'DIRECTOR', 'MANAGER'].includes(user.role) && (
                <Link href="/admin/equipe">Equipe comercial</Link>
              )}
              {canViewUnassignedLeads(user.role) && (
                <Link href="/admin/leads?assignment=unassigned">Distribuir leads</Link>
              )}
            </>
          )}
          {hasPermission(user.role, 'catalog:write') && (
            <>
              <Link href="/admin/empreendimentos">Páginas de empreendimentos</Link>
              <Link href="/admin/artigos">Artigos do blog</Link>
              <Link href="/admin/conteudo">Calendário e postagens</Link>
              <Link href="/admin/discovery">Links para revisar</Link>
            </>
          )}
          {hasPermission(user.role, 'users:manage') && (
            <Link href="/admin/usuarios">Usuários e acessos</Link>
          )}
        </div>
      </section>

      {hasPermission(user.role, 'crm:read') && <LeadRiskAlerts user={user} />}

      <div className="kpis">
        <div className="kpi">
          <b>{projects}</b>Empreendimentos
        </div>
        <div className="kpi">
          <b>{leadCount}</b>
          {canViewUnassignedLeads(user.role)
            ? 'Leads'
            : user.role === 'MANAGER'
              ? 'Leads da equipe'
              : 'Meus leads'}
        </div>
        {canViewUnassignedLeads(user.role) && (
          <div className="kpi">
            <b>{unassignedCount}</b>Sem responsável
          </div>
        )}
        <div className="kpi">
          <b>{articleLeads}</b>Leads de artigos
        </div>
        <div className="kpi">
          <b>{books}</b>Books
        </div>
        {hasPermission(user.role, 'catalog:write') && (
          <>
            <div className="kpi">
              <b>{todayContent}</b>Postagens de hoje
            </div>
            <div className="kpi">
              <b>{pendingPublications}</b>Canais pendentes
            </div>
          </>
        )}
      </div>

      <section className="admin-card">
        <div className="head">
          <div>
            <div className="eyebrow">Prioridade operacional</div>
            <h2>
              {hasOperationalAlerts
                ? 'Acompanhamentos que exigem ação'
                : 'Nenhum acompanhamento pendente para hoje'}
            </h2>
          </div>
          <Link href="/admin/agenda">Abrir agenda</Link>
        </div>

        {hasOperationalAlerts ? (
          <div className="kpis">
            <div className="kpi">
              <b>{overdueActivities}</b>Em atraso
            </div>
            <div className="kpi">
              <b>{dueTodayActivities}</b>Para hoje
            </div>
          </div>
        ) : (
          <p>Os próximos contatos continuam disponíveis na Agenda de acompanhamentos.</p>
        )}
      </section>

      <section className="admin-card">
        <div className="head">
          <div>
            <div className="eyebrow">Captação comercial</div>
            <h2>Origem, campanhas e atendimento</h2>
          </div>
          <span>Últimos {recentLeads.length} leads</span>
        </div>

        {recentLeads.length === 0 ? (
          <p>Os indicadores aparecerão quando os primeiros leads forem registrados.</p>
        ) : (
          <div className="editor-grid">
            <div>
              <div className="eyebrow">Canais</div>
              <ul>
                {channels.map((item) => (
                  <li key={item.label}>
                    {item.label}: {item.count} lead{item.count === 1 ? '' : 's'}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="eyebrow">Campanhas</div>
              {campaigns.length === 0 ? (
                <p>Não há campanhas UTM registradas neste recorte.</p>
              ) : (
                <ul>
                  {campaigns.map((item) => (
                    <li key={item.label}>
                      {item.label}: {item.count} lead{item.count === 1 ? '' : 's'}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <div className="eyebrow">Estágios</div>
              <ul>
                {statuses.map((item) => (
                  <li key={item.label}>
                    {item.label}: {item.count} lead{item.count === 1 ? '' : 's'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
