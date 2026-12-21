'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { encryptApiKey } from '@/lib/ai-key-vault';
import { getAiProvider, maskApiKey, validateApiKey } from '@/lib/ai-providers';
import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';

export async function connectProvider(form: FormData) {
  const user = await requirePermission('crm:manage');
  const provider = getAiProvider(String(form.get('provider') ?? ''));
  if (!provider || provider.kind !== 'api_key') redirect('/admin/painel-ia?erro=provedor');

  const apiKey = String(form.get('apiKey') ?? '');
  if (validateApiKey(provider, apiKey)) redirect('/admin/painel-ia?erro=chave');

  const secret = process.env.AI_KEY_ENCRYPTION_SECRET;
  if (!secret) redirect('/admin/painel-ia?erro=cofre');

  const model =
    String(form.get('model') ?? '')
      .trim()
      .slice(0, 100) || null;
  await db.aiProviderConnection.upsert({
    where: { userId_provider: { userId: user.id, provider: provider.id } },
    create: {
      userId: user.id,
      provider: provider.id,
      encryptedKey: encryptApiKey(apiKey.trim(), secret),
      keyHint: maskApiKey(apiKey),
      model,
    },
    update: {
      encryptedKey: encryptApiKey(apiKey.trim(), secret),
      keyHint: maskApiKey(apiKey),
      model,
    },
  });
  revalidatePath('/admin/painel-ia');
  redirect('/admin/painel-ia?conectado=' + provider.id);
}

export async function disconnectProvider(form: FormData) {
  const user = await requirePermission('crm:manage');
  const provider = getAiProvider(String(form.get('provider') ?? ''));
  if (!provider) redirect('/admin/painel-ia?erro=provedor');
  await db.aiProviderConnection.deleteMany({
    where: { userId: user.id, provider: provider.id },
  });
  revalidatePath('/admin/painel-ia');
  redirect('/admin/painel-ia');
}
