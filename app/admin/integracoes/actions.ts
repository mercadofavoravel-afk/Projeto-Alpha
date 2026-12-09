'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requirePermission } from '@/lib/auth';
import { sendLeadNotificationTestEmail } from '@/lib/email';
import { recordLeadNotificationTest, retryPendingLeadNotifications } from '@/lib/lead-notification';
import { SITE_CONFIG } from '@/lib/site-config';

export async function retryLeadNotificationsAction() {
  await requirePermission('users:manage');
  const result = await retryPendingLeadNotifications();
  revalidatePath('/admin/integracoes');
  revalidatePath('/admin');
  redirect(`/admin/integracoes?avisos=tentados-${result.attempted}-falharam-${result.failed}`);
}

export async function testLeadNotificationAction() {
  await requirePermission('users:manage');
  try {
    await sendLeadNotificationTestEmail({
      to: SITE_CONFIG.email,
      idempotencyKey: `alpha-lead-test-${randomUUID()}`,
    });
    await recordLeadNotificationTest({ ok: true });
    revalidatePath('/admin/integracoes');
    redirect('/admin/integracoes?teste=enviado');
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha desconhecida no teste do aviso';
    await recordLeadNotificationTest({ ok: false, error: message });
    revalidatePath('/admin/integracoes');
    redirect('/admin/integracoes?teste=falhou');
  }
}
