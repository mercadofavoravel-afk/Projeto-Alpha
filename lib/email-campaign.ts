/**
 * Disparador de campanhas de e-mail — lógica pura (19/dez/2026).
 *
 * Esta fatia NÃO envia e-mail. Ela define e testa as regras que qualquer
 * envio futuro precisa respeitar:
 * - segmento reaproveita os filtros de leads já existentes;
 * - lista de destinatários deduplicada por e-mail normalizado;
 * - supressão/descadastro sempre vence o segmento;
 * - lead sem e-mail ou sem consentimento nunca entra;
 * - prévia com personalização simples e link de descadastro obrigatório;
 * - chave de idempotência estável por campanha + destinatário, para o
 *   provedor (Resend) poder recusar duplicidade num reenvio.
 */
import { buildLeadWhere, parseLeadFilters, type LeadFilters } from './lead-filters';

export type CampaignSegmentInput = {
  channel?: string;
  campaign?: string;
  status?: string;
  responsible?: string;
  q?: string;
  neighborhood?: string;
};

export type CampaignDraft = {
  id: string;
  name: string;
  subject: string;
  bodyText: string;
  segment: CampaignSegmentInput;
};

export type CampaignLead = {
  id: string;
  name: string;
  email: string | null;
  consent: boolean;
};

export type SuppressionEntry = {
  email: string;
  reason: 'unsubscribed' | 'bounced' | 'complained' | 'manual';
};

export type SkippedRecipient = {
  leadId: string;
  email: string | null;
  reason: 'sem_email' | 'sem_consentimento' | 'suprimido' | 'duplicado';
  detail?: string;
};

export type RecipientList = {
  recipients: { leadId: string; name: string; email: string; idempotencyKey: string }[];
  skipped: SkippedRecipient[];
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Segmento da campanha = mesmos filtros da lista de leads (Prisma where). */
export function buildCampaignWhere(segment: CampaignSegmentInput) {
  const filters: LeadFilters = parseLeadFilters(segment);
  return buildLeadWhere(filters);
}

export function campaignIdempotencyKey(campaignId: string, email: string): string {
  return `campaign:${campaignId.trim()}:${normalizeEmail(email)}`;
}

export function buildRecipientList(
  draft: Pick<CampaignDraft, 'id'>,
  leads: CampaignLead[],
  suppression: SuppressionEntry[],
): RecipientList {
  const suppressed = new Map(suppression.map((s) => [normalizeEmail(s.email), s.reason]));
  const seen = new Set<string>();
  const recipients: RecipientList['recipients'] = [];
  const skipped: SkippedRecipient[] = [];

  for (const lead of leads) {
    const email = lead.email ? normalizeEmail(lead.email) : '';
    if (!email) {
      skipped.push({ leadId: lead.id, email: lead.email, reason: 'sem_email' });
      continue;
    }
    if (!lead.consent) {
      skipped.push({ leadId: lead.id, email, reason: 'sem_consentimento' });
      continue;
    }
    const suppressionReason = suppressed.get(email);
    if (suppressionReason) {
      skipped.push({ leadId: lead.id, email, reason: 'suprimido', detail: suppressionReason });
      continue;
    }
    if (seen.has(email)) {
      skipped.push({ leadId: lead.id, email, reason: 'duplicado' });
      continue;
    }
    seen.add(email);
    recipients.push({
      leadId: lead.id,
      name: lead.name,
      email,
      idempotencyKey: campaignIdempotencyKey(draft.id, email),
    });
  }
  return { recipients, skipped };
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || '';
}

/**
 * Renderiza a prévia para um destinatário. Placeholders suportados:
 * {{nome}}, {{primeiro_nome}}, {{bairro}} e {{descadastro}} (obrigatório
 * no corpo validado — ver validateCampaignDraft).
 */
export function renderPreview(
  draft: Pick<CampaignDraft, 'subject' | 'bodyText'>,
  lead: { name: string; neighborhood?: string | null },
  unsubscribeUrl: string,
): { subject: string; bodyText: string } {
  const fill = (text: string) =>
    text
      .replaceAll('{{primeiro_nome}}', firstName(lead.name))
      .replaceAll('{{nome}}', lead.name.trim())
      .replaceAll('{{bairro}}', lead.neighborhood?.trim() || '')
      .replaceAll('{{descadastro}}', unsubscribeUrl);
  return { subject: fill(draft.subject), bodyText: fill(draft.bodyText) };
}

export function validateCampaignDraft(draft: CampaignDraft): string[] {
  const errors: string[] = [];
  if (!draft.name.trim()) errors.push('Dê um nome à campanha.');
  if (!draft.subject.trim()) errors.push('Escreva o assunto do e-mail.');
  if (!draft.bodyText.trim()) errors.push('Escreva o texto do e-mail.');
  if (draft.bodyText && !draft.bodyText.includes('{{descadastro}}')) {
    errors.push('O texto precisa ter o link de descadastro ({{descadastro}}).');
  }
  return errors;
}
