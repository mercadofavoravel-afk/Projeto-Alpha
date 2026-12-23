// SDR de voz (Ana Júlia / Emily) — regras puras da fila de ligações.
//
// Desenho: docs/sdr-voz-ana-julia-emily.md (15/dez/2026), com a correção de
// 17/dez/2026: SEM transferência ao vivo — a SDR apresenta, qualifica e
// ranqueia; quem fica quente entra no CRM/Kanban e o especialista humano da
// fila assume. NENHUMA ligação real sai daqui: este módulo só monta e valida
// a fila. A discagem depende de provedor (ElevenLabs + SIP) configurado e da
// homologação com o Waldir ouvindo — ver app/admin/sdr-voz.

import { normalizePhone } from './lead-import';

export const VOICE_AGENT_IDS = ['ana-julia', 'emily'] as const;
export type VoiceAgentId = (typeof VOICE_AGENT_IDS)[number];

export interface VoiceAgent {
  id: VoiceAgentId;
  name: string;
  /** Final do número da linha da SDR (a linha em si é da empresa/cliente). */
  lineSuffix: string;
}

export const VOICE_AGENTS: VoiceAgent[] = [
  { id: 'ana-julia', name: 'Ana Júlia', lineSuffix: '1042' },
  { id: 'emily', name: 'Emily', lineSuffix: '4614' },
];

export function getVoiceAgent(id: string): VoiceAgent | null {
  return VOICE_AGENTS.find((a) => a.id === id) ?? null;
}

/** Telefone brasileiro válido para discagem: DDD + 8/9 dígitos, com 55. */
export function dialablePhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const normalized = normalizePhone(raw);
  // normalizePhone prefixa 55 em 10/11 dígitos; aceita também já com 55.
  return /^55\d{10,11}$/.test(normalized) ? normalized : null;
}

export interface VoiceCampaignDraft {
  name: string;
  agentId: string;
  /** Produto/empreendimento do roteiro (texto livre, conferido contra a tabela). */
  product: string;
  script: string;
  dailyCapPerLine: number;
}

export function validateVoiceCampaignDraft(draft: VoiceCampaignDraft): string[] {
  const errors: string[] = [];
  if (draft.name.trim().length < 3) errors.push('name');
  if (!getVoiceAgent(draft.agentId)) errors.push('agent');
  if (draft.product.trim().length < 2) errors.push('product');
  if (draft.script.trim().length < 40) errors.push('script');
  if (!draft.script.includes('{{primeiro_nome}}')) errors.push('script-name');
  if (
    !Number.isInteger(draft.dailyCapPerLine) ||
    draft.dailyCapPerLine < 1 ||
    draft.dailyCapPerLine > 200
  )
    errors.push('daily-cap');
  return errors;
}

export function renderScript(
  script: string,
  lead: { name: string; neighborhood?: string | null },
): string {
  const firstName = lead.name.trim().split(/\s+/)[0] ?? '';
  return script
    .replaceAll('{{primeiro_nome}}', firstName)
    .replaceAll('{{nome}}', lead.name.trim())
    .replaceAll('{{bairro}}', lead.neighborhood?.trim() || 'sua região');
}

/**
 * Janela de ligação (docs/sdr-voz §6): seg–sex 9h–18h, sáb 9h–13h,
 * nunca domingo. Recebe a data já no horário local da operação.
 */
export function isWithinCallWindow(at: Date): boolean {
  const day = at.getDay(); // 0 = domingo
  const hour = at.getHours();
  if (day === 0) return false;
  if (day === 6) return hour >= 9 && hour < 13;
  return hour >= 9 && hour < 18;
}

export const MAX_CALL_ATTEMPTS = 3;

/** Próxima tentativa: esgotou as 3, marca não localizado; senão reagenda. */
export function nextAttemptState(attempts: number): 'retry' | 'not-located' {
  return attempts >= MAX_CALL_ATTEMPTS ? 'not-located' : 'retry';
}

export type CallRanking = 'quente' | 'morno' | 'frio' | 'optout';

export interface QualificationAnswers {
  wantsVisitOrMaterial?: boolean;
  confirmedWhatsapp?: boolean;
  hasInterest?: boolean;
  askedToStop?: boolean;
}

/** Ranqueamento do desenho (§2): quente pede material/visita + confirma WhatsApp. */
export function rankQualification(a: QualificationAnswers): CallRanking {
  if (a.askedToStop) return 'optout';
  if (a.wantsVisitOrMaterial && a.confirmedWhatsapp) return 'quente';
  if (a.hasInterest || a.wantsVisitOrMaterial) return 'morno';
  return 'frio';
}

export interface QueueCandidate {
  leadId: string;
  name: string;
  phone: string | null;
  /** true quando o lead já está quente (entra primeiro na fila). */
  hot?: boolean;
}

export interface QueueEntry {
  leadId: string;
  phone: string;
}

export interface QueueSkip {
  leadId: string;
  reason: 'invalid-phone' | 'duplicate' | 'optout';
}

export interface CallQueue {
  entries: QueueEntry[];
  skipped: QueueSkip[];
}

/**
 * Monta a fila: dedupe por telefone normalizado (dentro da lista e contra
 * quem já está nesta campanha), opt-out bloqueia sempre, telefone inválido
 * fica de fora com motivo, quentes primeiro (ordem estável nos demais).
 */
export function buildCallQueue(
  candidates: QueueCandidate[],
  blockedPhones: Iterable<string>,
  alreadyQueuedPhones: Iterable<string> = [],
): CallQueue {
  const blocked = new Set([...blockedPhones].map((p) => dialablePhone(p) ?? p));
  const seen = new Set([...alreadyQueuedPhones].map((p) => dialablePhone(p) ?? p));
  const entries: (QueueEntry & { hot: boolean })[] = [];
  const skipped: QueueSkip[] = [];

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
    entries.push({ leadId: c.leadId, phone, hot: Boolean(c.hot) });
  }

  entries.sort((a, b) => Number(b.hot) - Number(a.hot));
  return { entries: entries.map(({ leadId, phone }) => ({ leadId, phone })), skipped };
}
