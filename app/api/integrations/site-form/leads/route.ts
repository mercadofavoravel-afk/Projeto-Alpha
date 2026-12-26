import { createHash, timingSafeEqual } from 'node:crypto';

import { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';

import { db } from '@/lib/db';
import { resolveLeadAssignment } from '@/lib/lead-routing';
import { deliverLeadNotification, leadNotificationPending } from '@/lib/lead-notification';
import {
  SITE_FORM_PROVIDER,
  buildSiteFormLeadMessage,
  parseSiteFormLead,
  siteFormExternalId,
  type SiteFormLead,
} from '@/lib/site-form-lead';

function sameSecret(actual: string, expected: string) {
  const actualHash = createHash('sha256').update(actual).digest();
  const expectedHash = createHash('sha256').update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

type Outcome = { leadId: string; duplicate: boolean };

async function receiveSiteFormLead(lead: SiteFormLead): Promise<Outcome> {
  const externalId = siteFormExternalId(lead);
  return db.$transaction(
    async (transaction) => {
      // Idempotency: a retried delivery of the same form entry never creates twice.
      if (externalId) {
        const receipt = await transaction.externalLeadReceipt.findUnique({
          where: { provider_externalId: { provider: SITE_FORM_PROVIDER, externalId } },
          select: { leadId: true },
        });
        if (receipt) return { leadId: receipt.leadId, duplicate: true };
      }
      // Dedupe by phone (house rule: a repeated lead never enters the CRM again),
      // comparing digit-normalized numbers so formatting differences do not slip through.
      const samePhone = await transaction.$queryRaw<Array<{ id: string }>>`
        SELECT "id" FROM "Lead"
        WHERE regexp_replace("phone", '\\D', '', 'g') = ${lead.phoneDigits}
           OR regexp_replace("phone", '\\D', '', 'g') = ${'55' + lead.phoneDigits}
           OR ${lead.phoneDigits} = '55' || regexp_replace("phone", '\\D', '', 'g')
        ORDER BY "createdAt" ASC
        LIMIT 1
      `;
      if (samePhone.length > 0) return { leadId: samePhone[0].id, duplicate: true };

      const { assignee, routingQueueId } = await resolveLeadAssignment(
        transaction,
        lead.neighborhood,
      );
      const receivedAt = new Date();
      const created = await transaction.lead.create({
        data: {
          name: lead.name,
          phone: lead.phone,
          email: lead.email,
          neighborhood: lead.neighborhood,
          source: `Site | formulário Captação IAP${lead.origin ? ` — ${lead.origin}` : ''}`.slice(
            0,
            120,
          ),
          message: buildSiteFormLeadMessage(lead),
          utmSource: lead.utmSource || 'site',
          utmMedium: lead.utmMedium || 'formulario',
          utmCampaign: lead.utmCampaign,
          consent: lead.consent,
          assignedToId: assignee?.id || null,
          routingQueueId,
        },
      });
      if (externalId) {
        await transaction.externalLeadReceipt.create({
          data: { provider: SITE_FORM_PROVIDER, externalId, leadId: created.id },
        });
      }
      await transaction.leadActivity.create({
        data: {
          leadId: created.id,
          type: 'TASK',
          dueAt: receivedAt,
          note: `Primeiro atendimento pendente: lead recebido do formulário do site${
            lead.origin ? ` (${lead.origin})` : ''
          } — pontuação ${lead.score} (${lead.qualified ? 'qualificado' : 'não qualificado'}).`,
        },
      });
      await transaction.auditLog.create({
        data: {
          action: 'lead.site_form_received',
          entityType: 'Lead',
          entityId: created.id,
          metadata: {
            origin: lead.origin,
            originUrl: lead.originUrl,
            score: lead.score,
            qualified: lead.qualified,
            answers: lead.answers,
            entryId: lead.entryId,
            assignedToId: assignee?.id,
          },
        },
      });
      await transaction.auditLog.create({ data: leadNotificationPending(created.id) });
      if (assignee) {
        await transaction.user.update({
          where: { id: assignee.id },
          data: { lastLeadAssignedAt: receivedAt },
        });
      }
      return { leadId: created.id, duplicate: false };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
}

export async function POST(request: Request) {
  const secret = process.env.SITE_FORM_WEBHOOK_SECRET;
  if (!secret || secret.length < 32 || secret.startsWith('replace-')) {
    return NextResponse.json({ message: 'Integração não configurada.' }, { status: 503 });
  }
  // The secret travels in the Authorization header — never in the URL (URLs get logged).
  const authorization = request.headers.get('authorization');
  const token =
    authorization?.match(/^Bearer ([^\s]+)$/i)?.[1] ||
    request.headers.get('x-webhook-secret') ||
    '';
  if (!sameSecret(token, secret)) {
    return NextResponse.json({ message: 'Não autorizado.' }, { status: 401 });
  }
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) {
    return NextResponse.json({ message: 'Conteúdo inválido.' }, { status: 415 });
  }
  if (Number(request.headers.get('content-length') || 0) > 64_000) {
    return NextResponse.json({ message: 'Conteúdo muito grande.' }, { status: 413 });
  }
  const raw = await request.text();
  if (raw.length > 64_000) {
    return NextResponse.json({ message: 'Conteúdo muito grande.' }, { status: 413 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ message: 'JSON inválido.' }, { status: 400 });
  }
  const lead = parseSiteFormLead(payload);
  if (!lead) return NextResponse.json({ message: 'Dados incompletos.' }, { status: 400 });

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const outcome = await receiveSiteFormLead(lead);
      if (!outcome.duplicate) await deliverLeadNotification(outcome.leadId);
      return NextResponse.json({ ok: true, duplicate: outcome.duplicate });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        // Lost a race on the receipt unique key: the entry was already received.
        return NextResponse.json({ ok: true, duplicate: true });
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2034' &&
        attempt === 0
      ) {
        continue;
      }
      return NextResponse.json({ message: 'Falha temporária. Tente novamente.' }, { status: 503 });
    }
  }
  return NextResponse.json({ message: 'Falha temporária. Tente novamente.' }, { status: 503 });
}
