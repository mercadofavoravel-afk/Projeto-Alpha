import { describe, expect, it } from 'vitest';

import {
  buildSiteFormLeadMessage,
  computeSiteFormScore,
  hasSamePhone,
  parseSiteFormLead,
  siteFormExternalId,
} from './site-form-lead';

const basePayload = {
  name: 'Maria Silva',
  phone: '(21) 96426-1042',
  email: 'MARIA@example.com',
  origin: 'COLEÇÃO LEBLON',
  origin_url: 'https://imoveisdealtopadraorio.com.br/colecao-leblon/',
  neighborhood: 'Leblon',
  answers: {
    p1_avanco: { points: 50, label: 'De imediato' },
    p2_valor: { points: 28, label: 'De R$ 3 a R$ 5 milhões' },
    p3_tipologia: { points: 10, label: '3 quartos' },
    p4_pagamento: { points: 15, label: 'Recursos próprios' },
  },
  entry_id: '14',
  utm_source: 'google',
  utm_medium: 'organic',
};

describe('parseSiteFormLead', () => {
  it('parses a full payload and recomputes score/qualified from the answers', () => {
    const lead = parseSiteFormLead(basePayload);
    expect(lead).not.toBeNull();
    expect(lead?.score).toBe(103);
    expect(lead?.qualified).toBe(true);
    expect(lead?.email).toBe('maria@example.com');
    expect(lead?.phoneDigits).toBe('5521964261042');
    expect(lead?.origin).toBe('COLEÇÃO LEBLON');
    expect(siteFormExternalId(lead!)).toBe('fluent3:14');
  });

  it('respects an explicit score/qualified sent by the site', () => {
    const lead = parseSiteFormLead({ ...basePayload, score: 88, qualified: true });
    expect(lead?.score).toBe(88);
    expect(lead?.qualified).toBe(true);
  });

  it('applies the > 50 threshold: exactly 50 does not qualify, 51 does', () => {
    const at50 = parseSiteFormLead({
      name: 'João Prado',
      phone: '21 98765-4321',
      answers: { p1_avanco: 0, p2_valor: 35, p3_tipologia: 15 },
    });
    expect(at50?.score).toBe(50);
    expect(at50?.qualified).toBe(false);
    const at51 = parseSiteFormLead({
      name: 'João Prado',
      phone: '21 98765-4321',
      answers: { p1_avanco: 30, p2_valor: 20, p3_tipologia: 1 },
    });
    // p3 points are accepted as sent; 30 + 20 + 1 = 51
    expect(at51?.score).toBe(51);
    expect(at51?.qualified).toBe(true);
  });

  it('rejects payloads without a usable name or phone', () => {
    expect(parseSiteFormLead({ phone: '21964261042' })).toBeNull();
    expect(parseSiteFormLead({ name: 'A', phone: '21964261042' })).toBeNull();
    expect(parseSiteFormLead({ name: 'Maria Silva', phone: '123' })).toBeNull();
    expect(parseSiteFormLead({ name: 'Maria Silva' })).toBeNull();
    expect(parseSiteFormLead('not-an-object')).toBeNull();
    expect(parseSiteFormLead(null)).toBeNull();
  });

  it('treats email as optional but validates it when present', () => {
    const noEmail = parseSiteFormLead({ name: 'Maria Silva', phone: '21964261042' });
    expect(noEmail?.email).toBeNull();
    expect(
      parseSiteFormLead({ name: 'Maria Silva', phone: '21964261042', email: 'nope' }),
    ).toBeNull();
  });

  it('accepts answers as bare point numbers', () => {
    const lead = parseSiteFormLead({
      name: 'Maria Silva',
      phone: '21964261042',
      answers: { p1_avanco: 30, p3_tipologia: 10 },
    });
    expect(lead?.answers.p1_avanco).toEqual({ points: 30, label: null });
    expect(lead?.score).toBe(40);
    expect(computeSiteFormScore(lead!.answers)).toBe(40);
  });
});

describe('hasSamePhone (dedupe por telefone)', () => {
  it('matches the same number across formattings', () => {
    const digits = '5521964261042';
    expect(hasSamePhone(['(21) 96426-1042'], digits)).toBe(true);
    expect(hasSamePhone(['21 96426-1042'], digits)).toBe(true);
    expect(hasSamePhone(['+55 21 96426-1042'], digits)).toBe(true);
    expect(hasSamePhone(['5521964261042'], digits)).toBe(true);
  });

  it('does not match a different number', () => {
    expect(hasSamePhone(['(21) 96426-1043', null, undefined, ''], '5521964261042')).toBe(false);
    expect(hasSamePhone([], '5521964261042')).toBe(false);
  });
});

describe('buildSiteFormLeadMessage', () => {
  it('summarizes origin, score and answers for the lead record', () => {
    const lead = parseSiteFormLead(basePayload)!;
    const message = buildSiteFormLeadMessage(lead);
    expect(message).toContain('COLEÇÃO LEBLON');
    expect(message).toContain('Pontuação: 103 (qualificado)');
    expect(message).toContain('Avanço: De imediato');
    expect(message).toContain('Pagamento: Recursos próprios');
  });
});
