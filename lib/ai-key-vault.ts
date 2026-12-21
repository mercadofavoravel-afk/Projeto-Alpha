// Cofre das chaves de IA do painel BYOK: a chave do usuário é gravada
// cifrada (AES-256-GCM) e nunca em texto puro. O segredo de cifragem vem
// só de ambiente (AI_KEY_ENCRYPTION_SECRET) — nenhum segredo no código.
// Formato gravado: v1:<iv base64>:<tag base64>:<ciphertext base64>

import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

function keyFromSecret(secret: string): Buffer {
  return createHash('sha256').update(secret, 'utf8').digest();
}

export function encryptApiKey(plain: string, secret: string | undefined): string {
  if (!secret) throw new Error('AI_KEY_ENCRYPTION_SECRET não configurado');
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', keyFromSecret(secret), iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${encrypted.toString('base64')}`;
}

export function decryptApiKey(stored: string, secret: string | undefined): string {
  if (!secret) throw new Error('AI_KEY_ENCRYPTION_SECRET não configurado');
  const parts = stored.split(':');
  if (parts.length !== 4 || parts[0] !== 'v1') throw new Error('Formato de chave gravada inválido');
  const [, ivB64, tagB64, dataB64] = parts;
  const decipher = createDecipheriv(
    'aes-256-gcm',
    keyFromSecret(secret),
    Buffer.from(ivB64, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}
