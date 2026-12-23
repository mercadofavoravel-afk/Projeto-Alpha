import 'server-only';

import type { User } from '@prisma/client';

import { db } from './db';
import { buildCampaignWhere, type CampaignSegmentInput } from './email-campaign';
import { leadAccessWhere } from './lead-access';
import { buildCallQueue } from './voice-sdr';

/**
 * Liga a lógica pura do SDR de voz (lib/voice-sdr) ao banco.
 *
 * NADA aqui liga para ninguém: o serviço monta a fila da campanha e grava o
 * registro completo (quem entra e quem foi pulado, com o motivo). A discagem
 * real continua desligada até a homologação com o Waldir ouvindo e o provedor
 * (ElevenLabs + SIP) configurado; quando ligar, ela lê os itens PENDING
 * gravados aqui, respeitando janela de horário, teto diário e opt-out.
 */
export async function prepareCallQueue(campaignId: string, user: User) {
  const campaign = await db.voiceCallCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign) throw new Error('Campanha de voz não encontrada');

  const segment = (campaign.segment ?? {}) as CampaignSegmentInput;
  const [leads, optOuts] = await Promise.all([
    db.lead.findMany({
      where: { AND: [buildCampaignWhere(segment), leadAccessWhere(user)] },
      select: { id: true, name: true, phone: true, status: true },
      orderBy: { createdAt: 'desc' },
    }),
    db.voiceCallOptOut.findMany({ select: { phone: true } }),
  ]);

  const queue = buildCallQueue(
    leads.map((l) => ({
      leadId: l.id,
      name: l.name,
      phone: l.phone,
      hot: l.status === 'QUALIFIED' || l.status === 'VISIT_SCHEDULED',
    })),
    optOuts.map((o) => o.phone),
  );

  // Registro completo e idempotente enquanto a campanha é rascunho: rodar a
  // prévia de novo substitui a fila anterior (itens já chamados não existem
  // nesta fase, pois a discagem está desligada).
  await db.$transaction([
    db.voiceCallItem.deleteMany({ where: { campaignId: campaign.id } }),
    db.voiceCallItem.createMany({
      data: [
        ...queue.entries.map((e) => ({
          campaignId: campaign.id,
          leadId: e.leadId,
          phone: e.phone,
          status: 'PENDING',
        })),
        ...queue.skipped.map((s) => ({
          campaignId: campaign.id,
          leadId: s.leadId,
          phone: '',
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
