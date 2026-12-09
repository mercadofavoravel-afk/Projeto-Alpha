import 'server-only';

import { db } from '@/lib/db';
import { sendNewLeadEmail } from '@/lib/email';
import { SITE_CONFIG } from '@/lib/site-config';

const pendingAction = 'lead.email_notification.pending';
const sentAction = 'lead.email_notification.sent';
const failedAction = 'lead.email_notification.failed';
const testAction = 'lead.email_notification.test';

function failureMessage(metadata: unknown): string | null {
  if (metadata && typeof metadata === 'object' && !Array.isArray(metadata)) {
    const error = (metadata as { error?: unknown }).error;
    return typeof error === 'string' && error.trim() ? error : null;
  }
  return null;
}

/** Aggregate only: no client contact details or notification credentials leave this helper. */
export async function leadNotificationHealth(since: Date) {
  const [pending, sent, latest, latestFailure] = await Promise.all([
    db.$queryRaw<Array<{ count: number; oldestAt: Date | null }>>`
      SELECT COUNT(*)::int AS count, MIN(p."createdAt") AS "oldestAt"
      FROM (
        SELECT p."entityId", MIN(p."createdAt") AS "createdAt"
        FROM "AuditLog" p
        JOIN "Lead" l ON l.id = p."entityId"
        WHERE p.action = ${pendingAction} AND p."entityType" = 'Lead'
          AND NOT EXISTS (
            SELECT 1 FROM "AuditLog" s
            WHERE s.action = ${sentAction} AND s."entityType" = 'Lead'
              AND s."entityId" = p."entityId"
          )
        GROUP BY p."entityId"
      ) p
    `,
    db.auditLog.count({
      where: { action: sentAction, entityType: 'Lead', createdAt: { gte: since } },
    }),
    db.auditLog.findFirst({
      where: { action: sentAction, entityType: 'Lead' },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true },
    }),
    db.auditLog.findFirst({
      where: { action: failedAction, entityType: 'Lead' },
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, metadata: true },
    }),
  ]);
  return {
    pending: pending[0]?.count ?? 0,
    oldestPendingAt: pending[0]?.oldestAt ?? null,
    sent,
    latestSentAt: latest?.createdAt,
    latestFailedAt: latestFailure?.createdAt ?? null,
    latestFailure: failureMessage(latestFailure?.metadata),
  };
}

/** The matrix inbox is fixed here; licensed organizations need their own scoped delivery. */
export function leadNotificationPending(leadId: string) {
  return {
    action: pendingAction,
    entityType: 'Lead',
    entityId: leadId,
    metadata: { destination: SITE_CONFIG.email },
  };
}

export async function deliverLeadNotification(leadId: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    await recordNotificationFailure(leadId, 'Configuração de e-mail transacional ausente');
    return false;
  }
  try {
    return await db.$transaction(
      async (transaction) => {
        // The same lead can be processed by its request and the daily recovery job.
        const lock = `lead-email:${leadId}`;
        // PostgreSQL returns void here; execute without decoding a result row in Prisma.
        await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lock}))`;
        const pending = await transaction.auditLog.findFirst({
          where: { action: pendingAction, entityType: 'Lead', entityId: leadId },
          select: { id: true },
        });
        if (!pending) return false;
        const sent = await transaction.auditLog.findFirst({
          where: { action: sentAction, entityType: 'Lead', entityId: leadId },
          select: { id: true },
        });
        if (sent) return true;

        const lead = await transaction.lead.findUnique({
          where: { id: leadId },
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            neighborhood: true,
            articleSlug: true,
            source: true,
            consent: true,
          },
        });
        if (!lead) return false;
        await sendNewLeadEmail({
          to: SITE_CONFIG.email,
          lead,
          idempotencyKey: `alpha-matrix-lead-${leadId}`,
        });
        await transaction.auditLog.create({
          data: {
            action: sentAction,
            entityType: 'Lead',
            entityId: leadId,
            metadata: { destination: SITE_CONFIG.email },
          },
        });
        return true;
      },
      { timeout: 15_000 },
    );
  } catch (error) {
    // An email failure must never discard a lead already committed to the CRM.
    console.error('Falha na notificação do lead matriz', { leadId, error });
    await recordNotificationFailure(leadId, error);
    return false;
  }
}

/**
 * The failure itself is the evidence: the Resend error is persisted in the
 * AuditLog so the admin can see why the notice did not go out, instead of
 * living only in a runtime log that the Hobby plan discards after one hour.
 * The write happens outside the delivery transaction, which rolls back on
 * failure, so the record survives the failed attempt.
 */
async function recordNotificationFailure(leadId: string, error: unknown) {
  const message = error instanceof Error ? error.message : 'Falha desconhecida no envio do aviso';
  try {
    await db.auditLog.create({
      data: {
        action: failedAction,
        entityType: 'Lead',
        entityId: leadId,
        metadata: { destination: SITE_CONFIG.email, error: message.slice(0, 500) },
      },
    });
  } catch (recordError) {
    // Recording the failure must never break the lead flow either.
    console.error('Falha ao registrar a falha da notificação do lead', { leadId, recordError });
  }
}

export type LeadNotificationState = 'sent' | 'pending' | 'failed' | 'not-queued';

export async function leadNotificationStatus(leadId: string): Promise<{
  state: LeadNotificationState;
  sentAt: Date | null;
  pendingSince: Date | null;
  failedAt: Date | null;
  error: string | null;
}> {
  const sent = await db.auditLog.findFirst({
    where: { action: sentAction, entityType: 'Lead', entityId: leadId },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });
  if (sent) {
    return {
      state: 'sent',
      sentAt: sent.createdAt,
      pendingSince: null,
      failedAt: null,
      error: null,
    };
  }
  const failed = await db.auditLog.findFirst({
    where: { action: failedAction, entityType: 'Lead', entityId: leadId },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true, metadata: true },
  });
  const pending = await db.auditLog.findFirst({
    where: { action: pendingAction, entityType: 'Lead', entityId: leadId },
    orderBy: { createdAt: 'asc' },
    select: { createdAt: true },
  });
  if (failed) {
    return {
      state: 'failed',
      sentAt: null,
      pendingSince: pending?.createdAt ?? null,
      failedAt: failed.createdAt,
      error: failureMessage(failed.metadata),
    };
  }
  if (pending) {
    return {
      state: 'pending',
      sentAt: null,
      pendingSince: pending.createdAt,
      failedAt: null,
      error: null,
    };
  }
  return { state: 'not-queued', sentAt: null, pendingSince: null, failedAt: null, error: null };
}

export async function recordLeadNotificationTest(result: { ok: boolean; error?: string | null }) {
  try {
    await db.auditLog.create({
      data: {
        action: testAction,
        entityType: 'Lead',
        entityId: null,
        metadata: {
          destination: SITE_CONFIG.email,
          ok: result.ok,
          ...(result.error ? { error: result.error.slice(0, 500) } : {}),
        },
      },
    });
  } catch (error) {
    console.error('Falha ao registrar o teste do aviso de novo lead', { error });
  }
}

export async function latestLeadNotificationTest(): Promise<{
  ok: boolean;
  at: Date;
  error: string | null;
} | null> {
  const latest = await db.auditLog.findFirst({
    where: { action: testAction, entityType: 'Lead' },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true, metadata: true },
  });
  if (!latest) return null;
  const metadata = latest.metadata;
  const ok =
    metadata !== null &&
    typeof metadata === 'object' &&
    !Array.isArray(metadata) &&
    (metadata as { ok?: unknown }).ok === true;
  return { ok, at: latest.createdAt, error: failureMessage(metadata) };
}

export async function retryPendingLeadNotifications(limit = 10) {
  const pending = await db.$queryRaw<Array<{ entityId: string }>>`
    SELECT p."entityId" AS "entityId"
    FROM "AuditLog" p
    JOIN "Lead" l ON l.id = p."entityId"
    WHERE p."action" = ${pendingAction} AND p."entityType" = 'Lead'
      AND p."entityId" IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM "AuditLog" s
        WHERE s."action" = ${sentAction} AND s."entityType" = 'Lead'
          AND s."entityId" = p."entityId"
      )
    GROUP BY p."entityId"
    ORDER BY MIN(p."createdAt"), p."entityId"
    LIMIT ${limit}
  `;
  const ids = pending.map((item) => item.entityId);
  let failed = 0;
  for (let start = 0; start < ids.length; start += 5) {
    const results = await Promise.all(ids.slice(start, start + 5).map(deliverLeadNotification));
    failed += results.filter((sent) => !sent).length;
  }
  return { attempted: ids.length, failed };
}
