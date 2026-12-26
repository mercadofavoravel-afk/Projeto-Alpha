import Link from 'next/link';

import { db } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { canViewUnassignedLeads, leadAccessWhere, leadAssignmentWhere } from '@/lib/lead-access';
import { TodayPanel } from './TodayPanel';
import { leadNotificationHealth } from '@/lib/lead-notification';
import { retryLeadNotificationsAction } from './integracoes/actions';

export const dynamic = 'force-dynamic';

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
}) {
  const user = await requireUser();
  const leadScope = leadAccessWhere(user);
  const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000);
  const params = searchParams ? await searchParams : {};
  const retryNotice = parseRetryNotice(params.avisos);

  const [projects, leadCount, unassignedCount, books, notifications] = await Promise.all([
    db.project.count(),
    db.lead.count({ where: leadScope }),
    canViewUnassignedLeads(user.role)
      ? db.lead.count({ where: leadAssignmentWhere(user, 'unassigned') })
      : Promise.resolve(0),
    db.bookIngestion.count(),
    hasPermission(user.role, 'crm:read') ? leadNotificationHealth(since) : Promise.resolve(null),
  ]);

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

      {hasPermission(user.role, 'crm:read') && <TodayPanel user={user} />}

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
          <b>{books}</b>Books
        </div>
      </div>
    </>
  );
}
