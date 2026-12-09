import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { sendLeadNotificationTestEmail, sendNewLeadEmail } from './email';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const lead = {
  id: 'lead-1',
  name: 'Cliente',
  phone: '21999999999',
  email: null,
  neighborhood: 'Leblon',
  articleSlug: null,
  source: null,
  consent: true,
};

describe('aviso de novo lead', () => {
  it('inclui o motivo do Resend no erro quando o envio é rejeitado', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-only');
    vi.stubEnv('EMAIL_FROM', 'Alpha <test@example.com>');
    const fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      text: async () => JSON.stringify({ message: 'The domain is not verified.' }),
    });
    vi.stubGlobal('fetch', fetch);
    await expect(
      sendNewLeadEmail({
        to: 'contato@imoveisdealtopadraorio.com.br',
        lead,
        idempotencyKey: 'new-lead/lead-1',
      }),
    ).rejects.toThrow('Falha no aviso de novo lead (403): The domain is not verified.');
  });

  it('envia o e-mail de teste identificado como teste, sem dados de cliente', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-only');
    vi.stubEnv('EMAIL_FROM', 'Alpha <test@example.com>');
    const fetch = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetch);
    await sendLeadNotificationTestEmail({
      to: 'contato@imoveisdealtopadraorio.com.br',
      idempotencyKey: 'lead-test/1',
    });
    const request = fetch.mock.calls[0][1];
    const body = JSON.parse(request.body);
    expect(body.subject).toContain('teste do aviso de novo lead');
    expect(body.text).toContain('Nenhum lead novo foi registrado');
    expect(request.headers['Idempotency-Key']).toBe('lead-test/1');
  });

  it('inclui o motivo do Resend no erro do teste quando o envio é rejeitado', async () => {
    vi.stubEnv('RESEND_API_KEY', 'test-only');
    vi.stubEnv('EMAIL_FROM', 'Alpha <test@example.com>');
    const fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ message: 'Invalid API key.' }),
    });
    vi.stubGlobal('fetch', fetch);
    await expect(
      sendLeadNotificationTestEmail({
        to: 'contato@imoveisdealtopadraorio.com.br',
        idempotencyKey: 'lead-test/2',
      }),
    ).rejects.toThrow('Falha no teste do aviso de novo lead (401): Invalid API key.');
  });
});
