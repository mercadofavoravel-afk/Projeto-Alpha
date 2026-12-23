'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import type { CampaignSegmentInput } from '@/lib/email-campaign';
import { validateVoiceCampaignDraft } from '@/lib/voice-sdr';
import { prepareCallQueue } from '@/lib/voice-sdr-service';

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

export async function createVoiceCampaignDraft(form: FormData) {
  const user = await requirePermission('crm:manage');
  const draft = {
    name: String(form.get('name') ?? '')
      .trim()
      .slice(0, 200),
    agentId: String(form.get('agentId') ?? '').trim(),
    product: String(form.get('product') ?? '')
      .trim()
      .slice(0, 200),
    script: String(form.get('script') ?? '')
      .trim()
      .slice(0, 20000),
    dailyCapPerLine: Number(form.get('dailyCapPerLine') ?? 40),
  };
  const errors = validateVoiceCampaignDraft(draft);
  if (errors.length > 0) redirect('/admin/sdr-voz?erro=rascunho');

  await db.voiceCallCampaign.create({
    data: { ...draft, segment: segmentFromForm(form), createdById: user.id },
  });
  revalidatePath('/admin/sdr-voz');
  redirect('/admin/sdr-voz?criada=1');
}

export async function prepareVoiceQueue(form: FormData) {
  const user = await requirePermission('crm:manage');
  const campaignId = String(form.get('campaignId') ?? '');
  const campaign = await db.voiceCallCampaign.findUnique({ where: { id: campaignId } });
  if (!campaign || campaign.status !== 'DRAFT') redirect('/admin/sdr-voz?erro=fila');

  await prepareCallQueue(campaignId, user);
  revalidatePath('/admin/sdr-voz');
  redirect('/admin/sdr-voz?fila=1');
}
