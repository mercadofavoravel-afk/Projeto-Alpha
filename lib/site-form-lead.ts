import { z } from 'zod';

import { normalizePhone } from './lead-import';

/**
 * Payload contract for the website form bridge (Fluent Forms "Captação IAP", ID 3,
 * on imoveisdealtopadraorio.com.br). The site-side sender is specified in
 * docs/ponte-formulario-site-crm.md. Radio values in that form ARE the points of
 * each answer, so `answers` carries points per question and the sender may also
 * include the labels, the total score and the qualified flag. When the score is
 * absent we recompute it here from the points, and `qualified` is score > 50 —
 * the exact rule of WPCode snippet 9175 on the site.
 */

export const SITE_FORM_PROVIDER = 'SITE_FORM';
export const SITE_FORM_QUALIFY_THRESHOLD = 50;

const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) =>
  z
    .union([z.string(), z.number()])
    .optional()
    .transform((value) =>
      value === undefined ? null : String(value).trim().slice(0, max) || null,
    );

const answer = z
  .union([
    z.object({
      points: z.coerce.number().int().min(0).max(100),
      label: text(200).optional(),
    }),
    z.coerce.number().int().min(0).max(100),
  ])
  .transform((value) =>
    typeof value === 'number'
      ? { points: value, label: null }
      : { points: value.points, label: value.label ?? null },
  );

const siteFormLeadSchema = z.object({
  name: text(120).pipe(z.string().min(2)),
  phone: text(30).pipe(z.string().min(8)),
  email: z
    .union([z.string().trim().email().max(254), z.literal('')])
    .optional()
    .transform((value) => value?.toLowerCase() || null),
  origin: optionalText(200),
  origin_url: optionalText(500),
  neighborhood: optionalText(120),
  answers: z
    .object({
      p1_avanco: answer.optional(),
      p2_valor: answer.optional(),
      p3_tipologia: answer.optional(),
      p4_pagamento: answer.optional(),
    })
    .optional(),
  score: z.coerce.number().int().min(0).max(400).optional(),
  qualified: z.boolean().optional(),
  entry_id: optionalText(64),
  consent: z.boolean().optional(),
  utm_source: optionalText(200),
  utm_medium: optionalText(200),
  utm_campaign: optionalText(200),
});

export type SiteFormAnswer = { points: number; label: string | null };

export type SiteFormLead = {
  name: string;
  /** Phone exactly as sent by the form (display value). */
  phone: string;
  /** Digits-only normalized phone (55-prefixed when 10/11 digits) — the dedupe key. */
  phoneDigits: string;
  email: string | null;
  origin: string | null;
  originUrl: string | null;
  neighborhood: string | null;
  answers: {
    p1_avanco?: SiteFormAnswer;
    p2_valor?: SiteFormAnswer;
    p3_tipologia?: SiteFormAnswer;
    p4_pagamento?: SiteFormAnswer;
  };
  score: number;
  qualified: boolean;
  entryId: string | null;
  consent: boolean;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
};

export function computeSiteFormScore(answers: SiteFormLead['answers']): number {
  return (
    (answers.p1_avanco?.points ?? 0) +
    (answers.p2_valor?.points ?? 0) +
    (answers.p3_tipologia?.points ?? 0) +
    (answers.p4_pagamento?.points ?? 0)
  );
}

export function parseSiteFormLead(payload: unknown): SiteFormLead | null {
  const parsed = siteFormLeadSchema.safeParse(payload);
  if (!parsed.success) return null;
  const data = parsed.data;

  const phoneDigits = normalizePhone(data.phone);
  if (!/^\d{10,15}$/.test(phoneDigits)) return null;

  const answers = data.answers ?? {};
  const score = data.score ?? computeSiteFormScore(answers);
  const qualified = data.qualified ?? score > SITE_FORM_QUALIFY_THRESHOLD;

  return {
    name: data.name,
    phone: data.phone,
    phoneDigits,
    email: data.email,
    origin: data.origin,
    originUrl: data.origin_url,
    neighborhood: data.neighborhood,
    answers,
    score,
    qualified,
    entryId: data.entry_id,
    consent: data.consent === true,
    utmSource: data.utm_source,
    utmMedium: data.utm_medium,
    utmCampaign: data.utm_campaign,
  };
}

/** Receipt external id for a Fluent Forms entry — makes webhook retries idempotent. */
export function siteFormExternalId(lead: Pick<SiteFormLead, 'entryId'>): string | null {
  return lead.entryId ? `fluent3:${lead.entryId}` : null;
}

/**
 * Phone dedupe: true when any candidate phone normalizes to the same digits as
 * the incoming lead. Candidates are raw stored phones (any formatting).
 */
export function hasSamePhone(
  candidates: Array<string | null | undefined>,
  phoneDigits: string,
): boolean {
  return candidates.some(
    (candidate) => candidate != null && normalizePhone(candidate) === phoneDigits,
  );
}

const ANSWER_LABELS: Array<[keyof SiteFormLead['answers'], string]> = [
  ['p1_avanco', 'Avanço'],
  ['p2_valor', 'Valor pretendido'],
  ['p3_tipologia', 'Tipologia'],
  ['p4_pagamento', 'Pagamento'],
];

/** Human-readable summary stored on the lead record (message) and reused in the activity note. */
export function buildSiteFormLeadMessage(lead: SiteFormLead): string {
  const lines: string[] = [
    `Lead do formulário do site (Captação IAP)${lead.origin ? ` — origem: ${lead.origin}` : ''}.`,
    `Pontuação: ${lead.score} (${lead.qualified ? 'qualificado' : 'não qualificado'}).`,
  ];
  for (const [key, label] of ANSWER_LABELS) {
    const answer = lead.answers[key];
    if (!answer) continue;
    lines.push(`${label}: ${answer.label ?? `${answer.points} pontos`}`);
  }
  if (lead.originUrl) lines.push(`Página: ${lead.originUrl}`);
  return lines.join('\n').slice(0, 2000);
}
