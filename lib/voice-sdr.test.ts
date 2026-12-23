import { describe, expect, it } from 'vitest';

import {
  buildCallQueue,
  dialablePhone,
  isWithinCallWindow,
  nextAttemptState,
  rankQualification,
  renderScript,
  validateVoiceCampaignDraft,
} from './voice-sdr';

describe('dialablePhone', () => {
  it('normaliza celular com DDD', () => {
    expect(dialablePhone('(21) 96426-1042')).toBe('5521964261042');
  });
  it('aceita já com 55 e recusa curto/estrangeiro', () => {
    expect(dialablePhone('5521964261042')).toBe('5521964261042');
    expect(dialablePhone('1234')).toBeNull();
    expect(dialablePhone(null)).toBeNull();
  });
});

describe('validateVoiceCampaignDraft', () => {
  const ok = {
    name: 'On Resort — teste interno',
    agentId: 'ana-julia',
    product: 'On Resort Cidade Jardim',
    script: 'Oi, {{primeiro_nome}}, tudo bem? Aqui é a Ana Júlia, da Imóveis de Alto Padrão Rio.',
    dailyCapPerLine: 40,
  };
  it('aceita rascunho completo', () => {
    expect(validateVoiceCampaignDraft(ok)).toEqual([]);
  });
  it('recusa agente inexistente, roteiro sem nome e teto inválido', () => {
    const errors = validateVoiceCampaignDraft({
      ...ok,
      agentId: 'x',
      script: 'Oi, tudo bem?',
      dailyCapPerLine: 0,
    });
    expect(errors).toContain('agent');
    expect(errors).toContain('script-name');
    expect(errors).toContain('daily-cap');
  });
});

describe('renderScript', () => {
  it('troca primeiro nome e bairro', () => {
    expect(
      renderScript('Oi, {{primeiro_nome}} ({{bairro}})', {
        name: 'Maria Silva',
        neighborhood: 'Barra',
      }),
    ).toBe('Oi, Maria (Barra)');
    expect(renderScript('Oi, {{primeiro_nome}} ({{bairro}})', { name: 'Maria Silva' })).toBe(
      'Oi, Maria (sua região)',
    );
  });
});

describe('isWithinCallWindow', () => {
  // 21/dez/2026 = segunda; 20/dez = domingo; 19/dez = sábado (horário local).
  it('seg–sex 9h–18h', () => {
    expect(isWithinCallWindow(new Date(2026, 11, 21, 10, 0))).toBe(true);
    expect(isWithinCallWindow(new Date(2026, 11, 21, 19, 0))).toBe(false);
  });
  it('sábado só até 13h e domingo nunca', () => {
    expect(isWithinCallWindow(new Date(2026, 11, 19, 12, 0))).toBe(true);
    expect(isWithinCallWindow(new Date(2026, 11, 19, 14, 0))).toBe(false);
    expect(isWithinCallWindow(new Date(2026, 11, 20, 10, 0))).toBe(false);
  });
});

describe('nextAttemptState / rankQualification', () => {
  it('3 tentativas esgotam', () => {
    expect(nextAttemptState(2)).toBe('retry');
    expect(nextAttemptState(3)).toBe('not-located');
  });
  it('ranqueia quente/morno/frio/optout', () => {
    expect(rankQualification({ wantsVisitOrMaterial: true, confirmedWhatsapp: true })).toBe(
      'quente',
    );
    expect(rankQualification({ hasInterest: true })).toBe('morno');
    expect(rankQualification({})).toBe('frio');
    expect(rankQualification({ askedToStop: true, wantsVisitOrMaterial: true })).toBe('optout');
  });
});

describe('buildCallQueue', () => {
  it('dedupe, bloqueia opt-out, pula inválido e põe quente primeiro', () => {
    const queue = buildCallQueue(
      [
        { leadId: 'a', name: 'A', phone: '21 96426-1042' },
        { leadId: 'b', name: 'B', phone: '(21) 96426-1042' },
        { leadId: 'c', name: 'C', phone: '21 99999-0000' },
        { leadId: 'd', name: 'D', phone: '123' },
        { leadId: 'e', name: 'E', phone: '21 98888-7777', hot: true },
      ],
      ['5521999990000'],
    );
    expect(queue.entries.map((e) => e.leadId)).toEqual(['e', 'a']);
    expect(queue.skipped).toEqual([
      { leadId: 'b', reason: 'duplicate' },
      { leadId: 'c', reason: 'optout' },
      { leadId: 'd', reason: 'invalid-phone' },
    ]);
  });
  it('não repete quem já está na campanha', () => {
    const queue = buildCallQueue(
      [{ leadId: 'a', name: 'A', phone: '21 96426-1042' }],
      [],
      ['5521964261042'],
    );
    expect(queue.entries).toEqual([]);
    expect(queue.skipped[0].reason).toBe('duplicate');
  });
});
