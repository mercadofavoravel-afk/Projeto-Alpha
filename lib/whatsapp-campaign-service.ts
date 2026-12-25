import 'server-only';

import type { User } from '@prisma/client';

import { db } from './db';
import { buildCampaignWhere, type CampaignSegmentInput } from './email-campaign';
import { leadAccessWhere } from './lead-access';
import { buildWhatsappQueue } from './whatsapp-campaign';

/**
 * Liga a lógica pura do disparador (lib/whatsapp-campaign) ao banco.
 *
 * NADA aqui envia mensagem: o serviço monta a fila da campanha e grava o
 * registro completo (quem entra e quem foi pulado, com o motivo). O envio
 * real continua desligado até homologação + provedor configurado (API
 * oficial) ou aceite do risco registrado (sem API oficial) + conferência
 * do número pela Noa/Waldir. Quando ligar, o envio lê os itens PENDING
 * gravados aqui, respeitando janela, teto diário, espaçamento e opt-out.
 */
export async function prepareWhatsappQueue(campaignId: string, user: User) {
  const campaign = await db.whatsappCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign) throw new Error('Campanha de WhatsApp não encontrada');

  const segment = (campaign.segment ?? {}) as CampaignSegmentInput;
  const [leads, optOuts] = await Promise.all([
    db.lead.findMany({
      where: { AND: [buildCampaignWhere(segment), leadAccessWhere(user)] },
      select: { id: true, name: true, phone: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.whatsappOptOut.findMany({ select: { phone: true } }),
  ]);

  const queue = buildWhatsappQueue(
    campaign.id,
    leads.map((l) => ({ leadId: l.id, name: l.name, phone: l.phone })),
    optOuts.map((o) => o.phone),
  );

  // Registro completo e idempotente enquanto a campanha é rascunho: rodar a
  // prévia de novo substitui a fila anterior (nada foi enviado nesta fase).
  await db.$transaction([
    db.whatsappCampaignItem.deleteMany({ where: { campaignId: campaign.id } }),
    db.whatsappCampaignItem.createMany({
      data: [
        ...queue.entries.map((e) => ({
          campaignId: campaign.id,
          leadId: e.leadId,
          phone: e.phone,
          idempotencyKey: e.idempotencyKey,
          status: 'PENDING',
        })),
        ...queue.skipped.map((s) => ({
          campaignId: campaign.id,
          leadId: s.leadId,
          phone: '',
          idempotencyKey: `whatsapp:${campaign.id}:skipped:${s.leadId}`,
          status: 'SKIPPED',
          skipReason: s.reason,
        })),
      ],
    }),
  ]);

  return {
    campaign,
    total: leads.length,
    ready: queue.entries.length,
    skipped: queue.skipped.length,
  };
}
