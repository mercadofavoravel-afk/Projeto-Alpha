/**
 * Descadastro público de campanhas de e-mail — token assinado (20/dez/2026).
 *
 * O link de descadastro que vai no corpo do e-mail carrega um token
 * assinado com HMAC-SHA256 usando um segredo que vive SÓ em variável de
 * ambiente do servidor (EMAIL_UNSUBSCRIBE_SECRET). Sem o segredo não dá
 * para forjar um token, então ninguém descadastra o e-mail de outra
 * pessoa. O token não expira: descadastro tem que funcionar para sempre
 * a partir de qualquer e-mail antigo.
 *
 * Este módulo é puro (recebe o segredo por parâmetro) para ser testável;
 * quem lê o ambiente é a rota pública de descadastro.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';

import { normalizeEmail } from './email-campaign';

function sign(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createUnsubscribeToken(email: string, secret: string): string {
  if (!secret) throw new Error('Segredo de descadastro não configurado');
  const payload = Buffer.from(normalizeEmail(email), 'utf8').toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
}

/** Devolve o e-mail do token se a assinatura confere; senão, null. */
export function readUnsubscribeToken(token: string, secret: string): string | null {
  if (!secret) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra !== undefined) return null;
  const expected = sign(payload, secret);
  const given = Buffer.from(signature);
  const wanted = Buffer.from(expected);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) return null;
  const email = Buffer.from(payload, 'base64url').toString('utf8');
  return email.includes('@') ? normalizeEmail(email) : null;
}

export function buildUnsubscribeUrl(baseUrl: string, email: string, secret: string): string {
  const base = baseUrl.replace(/\/+$/, '');
  return `${base}/descadastrar-email?token=${encodeURIComponent(createUnsubscribeToken(email, secret))}`;
}
