// Disparador de WhatsApp — regras puras da fila de mensagens (24/dez/2026).
//
// Desenho fechado com o Waldir em 08/dez/2026: DOIS modos —
// (1) COM API OFICIAL: produção maior, risco menor de banimento; o espaço
//     para plugar a API oficial fica pronto aqui (status do provedor abaixo),
//     mas nenhuma credencial é embutida e nenhum envio sai sem configuração.
// (2) SEM API OFICIAL: dispara também, mas o risco de banimento é MAIOR e
//     fica ESCRITO na ferramenta; exige aceite explícito do risco, teto
//     diário baixo e espaçamento mínimo entre mensagens ("aos poucos").
//
// ESTE MÓDULO NÃO ENVIA NADA. Ele só valida o rascunho, monta a prévia e a
// fila com registro completo (quem entra e quem ficou de fora, com motivo).
// O envio real continua desligado até homologação + provedor configurado +
// conferência do número — ver app/admin/disparador-whatsapp.

import { dialablePhone } from './voice-sdr';

export const WHATSAPP_MODES = ['official', 'unofficial'] as const;
export type WhatsappMode = (typeof WHATSAPP_MODES)[number];

export interface WhatsappModeInfo {
  id: WhatsappMode;
  label: string;
  /** Teto diário de mensagens por número neste modo. */
  dailyCapMax: number;
  /** Espaçamento mínimo entre mensagens, em segundos. */
  minSpacingSeconds: number;
  riskText: string;
}

export const WHATSAPP_MODE_INFO: WhatsappModeInfo[] = [
  {
    id: 'official',
    label: 'Com API oficial do WhatsApp',
    dailyCapMax: 1000,
    minSpacingSeconds: 0,
    riskText:
      'Modo com API oficial: produção maior e risco menor de banimento. Exige número e credenciais aprovados pela Meta, conectados nas configurações.',
  },
  {
    id: 'unofficial',
    label: 'Sem API oficial',
    dailyCapMax: 100,
    minSpacingSeconds: 30,
    riskText:
      'ATENÇÃO — SEM API OFICIAL O RISCO DE BANIMENTO DO NÚMERO É MAIOR. ' +
      'Dispare aos poucos, com espaçamento entre as mensagens, só para quem já tem relação com a empresa. ' +
      'Quem usa este modo usa sabendo dos riscos.',
  },
];

export function getWhatsappMode(id: string): WhatsappModeInfo | null {
  return WHATSAPP_MODE_INFO.find((m) => m.id === id) ?? null;
}

/**
 * Espaço da API oficial: o provedor só é "configurado" quando as variáveis
 * de ambiente da conta oficial existem. Nenhum valor é lido para o código
 * além da presença — e mesmo configurado, o envio segue desligado até a
 * homologação (ver tela do disparador).
 */
export function officialProviderConfigured(env: Record<string, string | undefined>): boolean {
  return Boolean(env.WHATSAPP_OFFICIAL_PHONE_NUMBER_ID && env.WHATSAPP_OFFICIAL_ACCESS_TOKEN);
}

export interface WhatsappCampaignDraft {
  name: string;
  mode: string;
  /** Texto da mensagem; com mídia, vira a legenda. */
  message: string;
  /** URL https opcional de foto/vídeo anexado (mídia do próprio acervo). */
  mediaUrl?: string | null;
  dailyCap: number;
  spacingSeconds: number;
  /** Aceite escrito do risco — obrigatório no modo sem API oficial. */
  riskAccepted: boolean;
}

export function validateWhatsappCampaignDraft(draft: WhatsappCampaignDraft): string[] {
  const errors: string[] = [];
  if (draft.name.trim().length < 3) errors.push('name');
  const mode = getWhatsappMode(draft.mode);
  if (!mode) errors.push('mode');
  if (draft.message.trim().length < 10) errors.push('message');
  if (!draft.message.includes('{{primeiro_nome}}')) errors.push('message-name');
  if (draft.mediaUrl && !/^https:\/\//.test(draft.mediaUrl.trim())) errors.push('media-url');
  if (mode) {
    if (
      !Number.isInteger(draft.dailyCap) ||
      draft.dailyCap < 1 ||
      draft.dailyCap > mode.dailyCapMax
    )
      errors.push('daily-cap');
    if (
      !Number.isInteger(draft.spacingSeconds) ||
      draft.spacingSeconds < mode.minSpacingSeconds ||
      draft.spacingSeconds > 3600
    )
      errors.push('spacing');
    if (mode.id === 'unofficial' && !draft.riskAccepted) errors.push('risk-not-accepted');
  }
  return errors;
}

export function renderWhatsappMessage(
  message: string,
  lead: { name: string; neighborhood?: string | null },
): string {
  const firstName = lead.name.trim().split(/\s+/)[0] ?? '';
  return message
    .replaceAll('{{primeiro_nome}}', firstName)
    .replaceAll('{{nome}}', lead.name.trim())
    .replaceAll('{{bairro}}', lead.neighborhood?.trim() || 'sua região');
}

/**
 * Janela para INICIAR conversa no WhatsApp (regra da casa): seg–sáb
 * 9h–19h, nunca domingo. Recebe a data já no horário local da operação.
 */
export function isWithinWhatsappWindow(at: Date): boolean {
  const day = at.getDay(); // 0 = domingo
  const hour = at.getHours();
  if (day === 0) return false;
  return hour >= 9 && hour < 19;
}

export function whatsappIdempotencyKey(campaignId: string, phone: string): string {
  return `whatsapp:${campaignId.trim()}:${phone}`;
}

export interface WhatsappQueueCandidate {
  leadId: string;
  name: string;
  phone: string | null;
}

export interface WhatsappQueueEntry {
  leadId: string;
  phone: string;
  idempotencyKey: string;
}

export interface WhatsappQueueSkip {
  leadId: string;
  reason: 'invalid-phone' | 'duplicate' | 'optout';
}

export interface WhatsappQueue {
  entries: WhatsappQueueEntry[];
  skipped: WhatsappQueueSkip[];
}

/**
 * Monta a fila: dedupe por telefone normalizado (na lista e contra quem já
 * está nesta campanha), opt-out ("não mandar mais") bloqueia sempre e
 * telefone inválido fica de fora com o motivo registrado.
 */
export function buildWhatsappQueue(
  campaignId: string,
  candidates: WhatsappQueueCandidate[],
  blockedPhones: Iterable<string>,
  alreadyQueuedPhones: Iterable<string> = [],
): WhatsappQueue {
  const blocked = new Set([...blockedPhones].map((p) => dialablePhone(p) ?? p));
  const seen = new Set([...alreadyQueuedPhones].map((p) => dialablePhone(p) ?? p));
  const entries: WhatsappQueueEntry[] = [];
  const skipped: WhatsappQueueSkip[] = [];

  for (const c of candidates) {
    const phone = dialablePhone(c.phone);
    if (!phone) {
      skipped.push({ leadId: c.leadId, reason: 'invalid-phone' });
      continue;
    }
    if (blocked.has(phone)) {
      skipped.push({ leadId: c.leadId, reason: 'optout' });
      continue;
    }
    if (seen.has(phone)) {
      skipped.push({ leadId: c.leadId, reason: 'duplicate' });
      continue;
    }
    seen.add(phone);
    entries.push({
      leadId: c.leadId,
      phone,
      idempotencyKey: whatsappIdempotencyKey(campaignId, phone),
    });
  }
  return { entries, skipped };
}
