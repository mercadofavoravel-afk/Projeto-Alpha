import { describe, expect, it } from 'vitest';

import {
  buildWhatsappQueue,
  getWhatsappMode,
  isWithinWhatsappWindow,
  officialProviderConfigured,
  renderWhatsappMessage,
  validateWhatsappCampaignDraft,
  whatsappIdempotencyKey,
} from './whatsapp-campaign';

describe('getWhatsappMode / officialProviderConfigured', () => {
  it('dois modos, tetos diferentes, risco maior sem API oficial', () => {
    expect(getWhatsappMode('official')?.dailyCapMax).toBe(1000);
    expect(getWhatsappMode('unofficial')?.dailyCapMax).toBe(100);
    expect(getWhatsappMode('unofficial')?.riskText).toContain('BANIMENTO');
    expect(getWhatsappMode('x')).toBeNull();
  });
  it('provedor oficial só com as duas variáveis presentes', () => {
    expect(officialProviderConfigured({})).toBe(false);
    expect(officialProviderConfigured({ WHATSAPP_OFFICIAL_PHONE_NUMBER_ID: '1' })).toBe(false);
    expect(
      officialProviderConfigured({
        WHATSAPP_OFFICIAL_PHONE_NUMBER_ID: '1',
        WHATSAPP_OFFICIAL_ACCESS_TOKEN: 'x',
      }),
    ).toBe(true);
  });
});

describe('validateWhatsappCampaignDraft', () => {
  const official = {
    name: 'On Resort — retomada',
    mode: 'official',
    message: 'Oi, {{primeiro_nome}}! Temos novidade do On Resort para você.',
    dailyCap: 200,
    spacingSeconds: 0,
    riskAccepted: false,
  };
  it('aceita oficial completo sem aceite de risco', () => {
    expect(validateWhatsappCampaignDraft(official)).toEqual([]);
  });
  it('sem API oficial: exige aceite, teto de 100 e espaçamento de 30s+', () => {
    const base = { ...official, mode: 'unofficial', dailyCap: 50, spacingSeconds: 30 };
    expect(validateWhatsappCampaignDraft(base)).toContain('risk-not-accepted');
    expect(validateWhatsappCampaignDraft({ ...base, riskAccepted: true })).toEqual([]);
    expect(validateWhatsappCampaignDraft({ ...base, riskAccepted: true, dailyCap: 101 })).toContain(
      'daily-cap',
    );
    expect(
      validateWhatsappCampaignDraft({ ...base, riskAccepted: true, spacingSeconds: 10 }),
    ).toContain('spacing');
  });
  it('recusa mensagem sem nome, mídia sem https e modo inexistente', () => {
    const errors = validateWhatsappCampaignDraft({
      ...official,
      mode: 'x',
      message: 'Oi, tudo bem? Temos novidade.',
      mediaUrl: 'http://exemplo.com/foto.jpg',
    });
    expect(errors).toContain('mode');
    expect(errors).toContain('message-name');
    expect(errors).toContain('media-url');
  });
});

describe('renderWhatsappMessage', () => {
  it('troca primeiro nome e bairro', () => {
    expect(
      renderWhatsappMessage('Oi, {{primeiro_nome}} ({{bairro}})', {
        name: 'Maria Silva',
        neighborhood: 'Barra',
      }),
    ).toBe('Oi, Maria (Barra)');
    expect(
      renderWhatsappMessage('Oi, {{primeiro_nome}} ({{bairro}})', { name: 'Maria Silva' }),
    ).toBe('Oi, Maria (sua região)');
  });
});

describe('isWithinWhatsappWindow', () => {
  // 21/dez/2026 = segunda; 20/dez = domingo; 19/dez = sábado (horário local).
  it('seg–sáb 9h–19h, domingo nunca', () => {
    expect(isWithinWhatsappWindow(new Date(2026, 11, 21, 10, 0))).toBe(true);
    expect(isWithinWhatsappWindow(new Date(2026, 11, 21, 19, 0))).toBe(false);
    expect(isWithinWhatsappWindow(new Date(2026, 11, 19, 18, 0))).toBe(true);
    expect(isWithinWhatsappWindow(new Date(2026, 11, 20, 10, 0))).toBe(false);
  });
});

describe('buildWhatsappQueue', () => {
  it('dedupe, bloqueia opt-out, pula inválido e gera chave de idempotência', () => {
    const queue = buildWhatsappQueue(
      'camp1',
      [
        { leadId: 'a', name: 'A', phone: '21 96426-1042' },
        { leadId: 'b', name: 'B', phone: '(21) 96426-1042' },
        { leadId: 'c', name: 'C', phone: '21 99999-0000' },
        { leadId: 'd', name: 'D', phone: '123' },
      ],
      ['5521999990000'],
    );
    expect(queue.entries).toEqual([
      { leadId: 'a', phone: '5521964261042', idempotencyKey: 'whatsapp:camp1:5521964261042' },
    ]);
    expect(queue.skipped).toEqual([
      { leadId: 'b', reason: 'duplicate' },
      { leadId: 'c', reason: 'optout' },
      { leadId: 'd', reason: 'invalid-phone' },
    ]);
    expect(whatsappIdempotencyKey('camp1', '5521964261042')).toBe('whatsapp:camp1:5521964261042');
  });
});
