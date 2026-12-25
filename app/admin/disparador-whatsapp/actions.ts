'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import type { CampaignSegmentInput } from '@/lib/email-campaign';
import { validateWhatsappCampaignDraft } from '@/lib/whatsapp-campaign';
import { prepareWhatsappQueue } from '@/lib/whatsapp-campaign-service';

function segmentFromForm(form: FormData): CampaignSegmentInput {
  const get = (name: string) => String(form.get(name) ?? '').trim() || undefined;
  return {
    neighborhood: get('neighborhood'),
    status: get('status'),
    channel: get('channel'),
    campaign: get('campaign'),
    q: get('q'),
  };
}

export async function createWhatsappCampaignDraft(form: FormData) {
  const user = await requirePermission('crm:manage');
  const draft = {
    name: String(form.get('name') ?? '')
      .trim()
      .slice(0, 200),
    mode: String(form.get('mode') ?? '').trim(),
    message: String(form.get('message') ?? '')
      .trim()
      .slice(0, 4000),
    mediaUrl: String(form.get('mediaUrl') ?? '').trim() || null,
    dailyCap: Number(form.get('dailyCap') ?? 50),
    spacingSeconds: Number(form.get('spacingSeconds') ?? 0),
    riskAccepted: form.get('riskAccepted') === 'on',
  };
  const errors = validateWhatsappCampaignDraft(draft);
  if (errors.length > 0) redirect('/admin/disparador-whatsapp?erro=rascunho');

  await db.whatsappCampaign.create({
    data: { ...draft, segment: segmentFromForm(form), createdById: user.id },
  });
  revalidatePath('/admin/disparador-whatsapp');
  redirect('/admin/disparador-whatsapp?criada=1');
}

export async function prepareWhatsappCampaignQueue(form: FormData) {
  const user = await requirePermission('crm:manage');
  const campaignId = String(form.get('campaignId') ?? '');
  const campaign = await db.whatsappCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign || campaign.status !== 'DRAFT') redirect('/admin/disparador-whatsapp?erro=fila');

  await prepareWhatsappQueue(campaignId, user);
  revalidatePath('/admin/disparador-whatsapp');
  redirect('/admin/disparador-whatsapp?fila=1');
}
