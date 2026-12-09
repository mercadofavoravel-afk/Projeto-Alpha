import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  permission: vi.fn(),
  receiptCount: vi.fn(),
  receiptLatest: vi.fn(),
  auditCount: vi.fn(),
  auditLatest: vi.fn(),
  mappedForms: vi.fn(),
  published: vi.fn(),
  health: vi.fn(),
  latestTest: vi.fn(),
  retry: vi.fn(),
  sendTest: vi.fn(),
  queues: vi.fn(),
  users: vi.fn(),
  leads: vi.fn(),
}));
vi.mock('@/lib/auth', () => ({ requirePermission: mocks.permission }));
vi.mock('@/lib/lead-notification', () => ({
  leadNotificationHealth: mocks.health,
  latestLeadNotificationTest: mocks.latestTest,
  retryPendingLeadNotifications: mocks.retry,
}));
vi.mock('@/lib/email', () => ({ sendLeadNotificationTestEmail: mocks.sendTest }));
vi.mock('@/lib/db', () => ({
  db: {
    externalLeadReceipt: { count: mocks.receiptCount, findFirst: mocks.receiptLatest },
    auditLog: { count: mocks.auditCount, findFirst: mocks.auditLatest },
    articleLeadIntegration: { count: mocks.mappedForms },
    article: { count: mocks.published },
    leadRouletteQueue: { findMany: mocks.queues },
    user: { count: mocks.users },
    lead: { count: mocks.leads },
  },
}));

import IntegrationsPage from './page';

describe('diagnóstico do recebimento de leads', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.permission.mockResolvedValue({ role: 'ADMIN' });
    mocks.receiptCount.mockResolvedValue(0);
    mocks.receiptLatest.mockResolvedValue(null);
    mocks.auditCount.mockResolvedValue(0);
    mocks.auditLatest.mockResolvedValue(null);
    mocks.mappedForms.mockResolvedValue(0);
    mocks.published.mockResolvedValue(175);
    mocks.queues.mockResolvedValue([]);
    mocks.users.mockResolvedValue(1);
    mocks.leads.mockResolvedValue(0);
    mocks.health.mockResolvedValue({
      pending: 0,
      oldestPendingAt: null,
      sent: 3,
      latestSentAt: new Date('2026-10-18T15:00:00Z'),
      latestFailedAt: null,
      latestFailure: null,
    });
    mocks.latestTest.mockResolvedValue(null);
  });

  it('exige permissão de gestão antes de consultar dados da instalação', async () => {
    mocks.permission.mockRejectedValue(new Error('redirect'));
    await expect(IntegrationsPage({})).rejects.toThrow('redirect');
    expect(mocks.permission).toHaveBeenCalledWith('users:manage');
    expect(mocks.receiptCount).not.toHaveBeenCalled();
    expect(mocks.health).not.toHaveBeenCalled();
  });

  it('separa a fila de e-mails do recebimento Respondi e dos artigos publicados', async () => {
    mocks.receiptCount.mockImplementation(({ where }) =>
      Promise.resolve(where.provider === 'RESPONDI' ? 2 : 0),
    );
    mocks.mappedForms.mockResolvedValue(4);
    mocks.health.mockResolvedValue({
      pending: 2,
      oldestPendingAt: new Date('2026-10-22T12:00:00Z'),
      sent: 3,
      latestFailedAt: null,
      latestFailure: null,
    });
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('2 avisos aguardando envio.');
    expect(html).toContain('Pendência mais antiga: 22/10/2026, 09:00.');
    expect(html).toContain('Respondi · artigos');
    expect(html).toContain('4 de 175 artigos publicados');
    expect(html).toContain('O cadastro permanece no CRM se o aviso falhar.');
    expect(mocks.receiptCount).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ provider: 'RESPONDI' }) }),
    );
  });

  it('não apresenta ausência de pendências como prova de integração externa', async () => {
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('Não há avisos pendentes na fila registrada.');
    expect(html).toContain('Ausência de avisos pendentes não comprova');
    expect(html).toContain('0 de 175 artigos publicados');
  });

  it('expõe ausência de roleta sem confundir cadastro com cliente ou usuário habilitado com online', async () => {
    mocks.leads.mockImplementation(({ where }) =>
      Promise.resolve(where.routingQueueId === null ? 2 : 3),
    );
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('A roleta ainda não foi configurada.');
    expect(html).toContain('3 cadastro(s) aguardando na roleta; 2');
    expect(html).toContain('não representam clientes');
    expect(html).toContain('não comprova presença online');
  });

  it('distingue filas pausadas de fila ativa e mantém as pendências visíveis', async () => {
    mocks.queues.mockResolvedValue([{ id: 'queue', name: 'Geral', enabled: false }]);
    expect(renderToStaticMarkup(await IntegrationsPage({}))).toContain(
      'Todas as filas estão pausadas.',
    );
    mocks.queues.mockResolvedValue([{ id: 'queue', name: 'Geral', enabled: true }]);
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('1 fila(s) ativa(s) de 1');
    expect(html).not.toContain('Todas as filas estão pausadas.');
  });
  it('não confunde ausência de heartbeat com automação operacional', async () => {
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('Repique: sem execução comprovada');
    expect(html).toContain('Roleta: sem execução comprovada');
    expect(html).toContain('não comprovam o agendador externo');
  });

  it('diferencia execução recente de heartbeat atrasado por rotina', async () => {
    mocks.auditLatest.mockImplementation(({ where }) =>
      Promise.resolve(
        where.action === 'lead.repique_server_tick'
          ? { createdAt: new Date() }
          : where.action === 'lead.roulette_server_tick'
            ? { createdAt: new Date(Date.now() - 600_000) }
            : null,
      ),
    );
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('Repique: execução recente');
    expect(html).toContain('Roleta: execução atrasada');
  });

  it('mostra o botão de teste, a última falha e o resultado do último teste', async () => {
    mocks.health.mockResolvedValue({
      pending: 1,
      oldestPendingAt: new Date('2026-10-22T12:00:00Z'),
      sent: 3,
      latestSentAt: new Date('2026-10-18T15:00:00Z'),
      latestFailedAt: new Date('2026-12-09T11:00:00Z'),
      latestFailure: 'Falha no aviso de novo lead (403): The domain is not verified.',
    });
    mocks.latestTest.mockResolvedValue({
      ok: false,
      at: new Date('2026-12-09T11:30:00Z'),
      error: 'Falha no teste do aviso de novo lead (403): The domain is not verified.',
    });
    const html = renderToStaticMarkup(await IntegrationsPage({}));
    expect(html).toContain('Testar envio');
    expect(html).toContain('Reenviar agora');
    expect(html).toContain('Última falha:');
    expect(html).toContain('The domain is not verified.');
    expect(html).toContain('Último teste: falhou');
  });
});
