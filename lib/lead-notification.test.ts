import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  transaction: vi.fn(),
  lock: vi.fn(),
  findAudit: vi.fn(),
  findLead: vi.fn(),
  createAudit: vi.fn(),
  countAudit: vi.fn(),
  send: vi.fn(),
  pendingQuery: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    $transaction: mocks.transaction,
    $queryRaw: mocks.pendingQuery,
    auditLog: {
      create: mocks.createAudit,
      findFirst: mocks.findAudit,
      count: mocks.countAudit,
    },
  },
}));
vi.mock('@/lib/email', () => ({ sendNewLeadEmail: mocks.send }));

import {
  deliverLeadNotification,
  leadNotificationHealth,
  leadNotificationStatus,
  retryPendingLeadNotifications,
} from './lead-notification';

describe('notificação de lead da matriz', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv('RESEND_API_KEY', 'configured');
    vi.stubEnv('EMAIL_FROM', 'Alpha <alertas@example.com>');
    mocks.lock.mockResolvedValue([]);
    mocks.findAudit.mockResolvedValueOnce({ id: 'pending' }).mockResolvedValueOnce(null);
    mocks.findLead.mockResolvedValue({
      id: 'lead-1',
      name: 'Cliente',
      phone: '21999999999',
      email: null,
      neighborhood: 'Leblon',
      articleSlug: 'plantas-leblon',
      source: 'Respondi',
      consent: true,
    });
    mocks.send.mockResolvedValue(undefined);
    mocks.createAudit.mockResolvedValue({ id: 'sent' });
    mocks.countAudit.mockResolvedValue(0);
    mocks.transaction.mockImplementation((run: (tx: unknown) => Promise<unknown>) =>
      run({
        $executeRaw: mocks.lock,
        auditLog: { findFirst: mocks.findAudit, create: mocks.createAudit },
        lead: { findUnique: mocks.findLead },
      }),
    );
  });

  it('avisa a caixa da matriz após localizar a pendência e registra a entrega', async () => {
    expect(await deliverLeadNotification('lead-1')).toBe(true);
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'contato@imoveisdealtopadraorio.com.br',
        idempotencyKey: 'alpha-matrix-lead-lead-1',
        lead: expect.objectContaining({ articleSlug: 'plantas-leblon' }),
      }),
    );
    expect(mocks.createAudit).toHaveBeenCalledWith({
      data: expect.objectContaining({ action: 'lead.email_notification.sent', entityId: 'lead-1' }),
    });
  });

  it('registra o motivo da falha no histórico quando o provedor de e-mail falha', async () => {
    mocks.send.mockRejectedValue(
      new Error('Falha no aviso de novo lead (403): The domain is not verified.'),
    );
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(await deliverLeadNotification('lead-1')).toBe(false);
    expect(mocks.createAudit).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: 'lead.email_notification.failed',
        entityId: 'lead-1',
        metadata: expect.objectContaining({
          error: expect.stringContaining('403'),
        }),
      }),
    });
    expect(mocks.createAudit).not.toHaveBeenCalledWith({
      data: expect.objectContaining({ action: 'lead.email_notification.sent' }),
    });
    log.mockRestore();
  });

  it('não envia se já houver entrega registrada', async () => {
    mocks.findAudit.mockReset();
    mocks.findAudit.mockResolvedValueOnce({ id: 'pending' }).mockResolvedValueOnce({ id: 'sent' });
    expect(await deliverLeadNotification('lead-1')).toBe(true);
    expect(mocks.send).not.toHaveBeenCalled();
  });

  it('recupera pendências não entregues', async () => {
    mocks.pendingQuery.mockResolvedValue([{ entityId: 'lead-1' }]);
    expect(await retryPendingLeadNotifications()).toEqual({ attempted: 1, failed: 0 });
    expect(mocks.send).toHaveBeenCalledTimes(1);
  });

  it('expõe a última falha do aviso no diagnóstico de saúde', async () => {
    mocks.pendingQuery.mockResolvedValue([
      { count: 2, oldestAt: new Date('2026-12-09T08:00:00Z') },
    ]);
    mocks.countAudit.mockResolvedValue(5);
    mocks.findAudit.mockReset();
    mocks.findAudit
      .mockResolvedValueOnce({ createdAt: new Date('2026-12-09T10:00:00Z') })
      .mockResolvedValueOnce({ createdAt: new Date('2026-12-09T11:00:00Z') })
      .mockResolvedValueOnce({
        createdAt: new Date('2026-12-09T11:30:00Z'),
        metadata: { error: 'Falha no aviso de novo lead (403): The domain is not verified.' },
      });
    const health = await leadNotificationHealth(new Date('2026-11-11T00:00:00Z'));
    expect(health.pending).toBe(2);
    expect(health.sent).toBe(5);
    expect(health.latestFailure).toContain('403');
    expect(health.latestFailedAt).toEqual(new Date('2026-12-09T11:00:00Z'));
  });

  describe('status do aviso de um lead', () => {
    it('mostra enviado quando há entrega registrada', async () => {
      mocks.findAudit.mockReset();
      mocks.findAudit.mockResolvedValueOnce({ createdAt: new Date('2026-12-09T10:00:00Z') });
      const status = await leadNotificationStatus('lead-1');
      expect(status.state).toBe('sent');
      expect(status.sentAt).toEqual(new Date('2026-12-09T10:00:00Z'));
    });

    it('mostra a última falha com o motivo quando o envio falhou', async () => {
      mocks.findAudit.mockReset();
      mocks.findAudit
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          createdAt: new Date('2026-12-09T11:00:00Z'),
          metadata: { error: 'Falha no aviso de novo lead (403): The domain is not verified.' },
        })
        .mockResolvedValueOnce({ createdAt: new Date('2026-12-09T09:00:00Z') });
      const status = await leadNotificationStatus('lead-1');
      expect(status.state).toBe('failed');
      expect(status.error).toContain('403');
      expect(status.pendingSince).toEqual(new Date('2026-12-09T09:00:00Z'));
    });

    it('mostra pendente quando há pendência sem entrega nem falha', async () => {
      mocks.findAudit.mockReset();
      mocks.findAudit
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({ createdAt: new Date('2026-12-09T08:00:00Z') });
      const status = await leadNotificationStatus('lead-1');
      expect(status.state).toBe('pending');
      expect(status.pendingSince).toEqual(new Date('2026-12-09T08:00:00Z'));
    });

    it('mostra não solicitado quando não há registro de aviso', async () => {
      mocks.findAudit.mockReset();
      mocks.findAudit.mockResolvedValue(null);
      const status = await leadNotificationStatus('lead-1');
      expect(status.state).toBe('not-queued');
    });
  });
});
