import 'server-only';

import type { User } from '@prisma/client';

import { db } from './db';
import {
  buildCampaignWhere,
  buildRecipientList,
  type CampaignSegmentInput,
} from './email-campaign';
import { leadAccessWhere } from './lead-access';

/**
 * Liga a lógica pura do disparador (lib/email-campaign) ao banco.
 *
 * NADA aqui envia e-mail: o serviço monta a prévia da campanha e grava o
 * registro completo (quem entra e quem foi pulado, com o motivo). O envio
 * real continua desligado até a homologação com o Waldir e a configuração
 * do provedor; quando ligar, ele lê os destinatários PENDING gravados
 * aqui e usa a idempotencyKey de cada um.
 */
export async function prepareCampaignRecipients(campaignId: string, user: User) {
  const campaign = await db.emailCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign) throw new Error('Campanha de e-mail não encontrada');

  const segment = (campaign.segment ?? {}) as CampaignSegmentInput;
  const [leads, suppression] = await Promise.all([
    db.lead.findMany({
      where: { AND: [buildCampaignWhere(segment), leadAccessWhere(user)] },
      select: { id: true, name: true, email: true, consent: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.emailSuppression.findMany({ select: { email: true, reason: true } }),
  ]);

  const list = buildRecipientList(
    { id: campaign.id },
    leads,
    suppression.map((s) => ({
      email: s.email,
      reason: s.reason as 'unsubscribed' | 'bounced' | 'complained' | 'manual',
    })),
  );

  // Registro completo e idempotente: rodar a prévia de novo substitui a
  // lista anterior enquanto a campanha não saiu do rascunho.
  await db.$transaction([
    db.emailCampaignRecipient.deleteMany({ where: { campaignId: campaign.id } }),
    db.emailCampaignRecipient.createMany({
      data: [
        ...list.recipients.map((r) => ({
          campaignId: campaign.id,
          leadId: r.leadId,
          email: r.email,
          idempotencyKey: r.idempotencyKey,
          status: 'PENDING',
        })),
        ...list.skipped.map((s) => ({
          campaignId: campaign.id,
          leadId: s.leadId,
          email: s.email ?? '',
          idempotencyKey: `campaign:${campaign.id}:skipped:${s.leadId}`,
          status: 'SKIPPED',
          skipReason: s.detail ? `${s.reason}:${s.detail}` : s.reason,
        })),
      ],
    }),
  ]);

  return {
    campaign,
    total: leads.length,
    ready: list.recipients.length,
    skipped: list.skipped.length,
  };
}
