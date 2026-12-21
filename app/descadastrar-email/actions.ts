'use server';

import { redirect } from 'next/navigation';

import { db } from '@/lib/db';
import { readUnsubscribeToken } from '@/lib/email-unsubscribe';

export async function unsubscribeAction(formData: FormData) {
  const token = String(formData.get('token') ?? '');
  const secret = process.env.EMAIL_UNSUBSCRIBE_SECRET ?? '';
  const email = readUnsubscribeToken(token, secret);
  if (!email) redirect('/descadastrar-email?erro=1');

  // Supressão é a fonte da verdade do disparador: quem está aqui nunca
  // entra numa lista de destinatários (lib/email-campaign).
  await db.emailSuppression.upsert({
    where: { email },
    create: { email, reason: 'unsubscribed' },
    update: {},
  });

  redirect('/descadastrar-email?feito=1');
}
