import { describe, expect, it } from 'vitest';
import {
  buildCampaignWhere,
  buildRecipientList,
  campaignIdempotencyKey,
  normalizeEmail,
  renderPreview,
  validateCampaignDraft,
  type CampaignDraft,
} from './email-campaign';

const draft: CampaignDraft = {
  id: 'camp-1',
  name: 'Dezembro',
  subject: 'Olá, {{primeiro_nome}}',
  bodyText: 'Oi {{nome}}, novidades em {{bairro}}. Para sair: {{descadastro}}',
  segment: { neighborhood: 'Barra da Tijuca', status: 'NEW' },
};

describe('email campaign', () => {
  it('segmento reaproveita os filtros de leads (bairro + status)', () => {
    const where = buildCampaignWhere(draft.segment);
    expect(where).toMatchObject({
      status: 'NEW',
      neighborhood: { equals: 'Barra da Tijuca', mode: 'insensitive' },
    });
  });

  it('deduplica por e-mail normalizado e respeita supressão, consentimento e sem e-mail', () => {
    const list = buildRecipientList(
      draft,
      [
        { id: '1', name: 'Ana', email: ' Ana@X.com ', consent: true },
        { id: '2', name: 'Ana 2', email: 'ana@x.com', consent: true },
        { id: '3', name: 'Beto', email: 'beto@x.com', consent: true },
        { id: '4', name: 'Caio', email: 'caio@x.com', consent: false },
        { id: '5', name: 'Duda', email: null, consent: true },
      ],
      [{ email: 'BETO@x.com', reason: 'unsubscribed' }],
    );
    expect(list.recipients).toHaveLength(1);
    expect(list.recipients[0]).toMatchObject({ leadId: '1', email: 'ana@x.com' });
    expect(list.skipped.map((s) => s.reason)).toEqual([
      'duplicado',
      'suprimido',
      'sem_consentimento',
      'sem_email',
    ]);
  });

  it('chave de idempotência é estável e normaliza o e-mail', () => {
    expect(campaignIdempotencyKey('camp-1', ' Ana@X.com ')).toBe(
      campaignIdempotencyKey('camp-1', 'ana@x.com'),
    );
    expect(normalizeEmail(' A@B.COM ')).toBe('a@b.com');
  });

  it('prévia personaliza nome/bairro e injeta o descadastro', () => {
    const preview = renderPreview(
      draft,
      { name: 'Ana Souza', neighborhood: 'Barra da Tijuca' },
      'https://exemplo.test/descadastrar?token=1',
    );
    expect(preview.subject).toBe('Olá, Ana');
    expect(preview.bodyText).toContain('Oi Ana Souza, novidades em Barra da Tijuca.');
    expect(preview.bodyText).toContain('https://exemplo.test/descadastrar?token=1');
    expect(preview.bodyText).not.toContain('{{');
  });

  it('validação exige nome, assunto, texto e link de descadastro', () => {
    expect(validateCampaignDraft(draft)).toEqual([]);
    expect(
      validateCampaignDraft({ ...draft, name: ' ', subject: '', bodyText: 'sem link' }),
    ).toEqual([
      'Dê um nome à campanha.',
      'Escreva o assunto do e-mail.',
      'O texto precisa ter o link de descadastro ({{descadastro}}).',
    ]);
  });
});
