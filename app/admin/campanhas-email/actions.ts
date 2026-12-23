'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import { validateCampaignDraft, type CampaignSegmentInput } from '@/lib/email-campaign';
import { prepareCampaignRecipients } from '@/lib/email-campaign-service';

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

export async function createCampaignDraft(form: FormData) {
  const user = await requirePermission('crm:manage');
  const draft = {
    id: 'novo',
    name: String(form.get('name') ?? '')
      .trim()
      .slice(0, 200),
    subject: String(form.get('subject') ?? '')
      .trim()
      .slice(0, 300),
    bodyText: String(form.get('bodyText') ?? '')
      .trim()
      .slice(0, 20000),
    segment: segmentFromForm(form),
  };
  const errors = validateCampaignDraft(draft);
  if (errors.length > 0) redirect('/admin/campanhas-email?erro=rascunho');

  await db.emailCampaign.create({
    data: {
      name: draft.name,
      subject: draft.subject,
      bodyText: draft.bodyText,
      segment: draft.segment,
      createdById: user.id,
    },
  });
  revalidatePath('/admin/campanhas-email');
  redirect('/admin/campanhas-email?criada=1');
}

export async function prepareCampaignPreview(form: FormData) {
  const user = await requirePermission('crm:manage');
  const campaignId = String(form.get('campaignId') ?? '');
  const campaign = await db.emailCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign || campaign.status !== 'DRAFT') redirect('/admin/campanhas-email?erro=previa');

  await prepareCampaignRecipients(campaignId, user);
  revalidatePath('/admin/campanhas-email');
  redirect('/admin/campanhas-email?previa=1');
}
