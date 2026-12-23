import { db } from '@/lib/db';
import { requireApiPermission } from '@/lib/auth';
import { parseLeadFilters, statusLabel } from '@/lib/lead-filters';
import { typologyFromMessage } from '@/lib/lead-typology';
import { buildLeadListWhere, parseLeadRiskFilter } from '@/lib/lead-list-query';
import { leadExcelBuffer } from '@/lib/lead-excel';

function csvCell(value: unknown) {
  const text = String(value ?? '');
  const safeText = /^[=+\-@]/u.test(text) ? `'${text}` : text;

  return `"${safeText.replace(/"/gu, '""')}"`;
}

function toCsvRow(values: unknown[]) {
  return values.map(csvCell).join(',');
}

export async function GET(request: Request) {
  const auth = await requireApiPermission('crm:read');

  if (!auth.ok) {
    return Response.json({ error: auth.error }, { status: auth.status });
  }

  const url = new URL(request.url);
  const filters = parseLeadFilters({
    channel: url.searchParams.get('channel') || undefined,
    campaign: url.searchParams.get('campaign') || undefined,
    status: url.searchParams.get('status') || undefined,
    responsible: url.searchParams.get('responsible') || undefined,
    q: url.searchParams.get('q') || undefined,
    neighborhood: url.searchParams.get('neighborhood') || undefined,
  });

  const leads = await db.lead.findMany({
    where: buildLeadListWhere(
      filters,
      auth.user,
      url.searchParams.get('assignment') || undefined,
      parseLeadRiskFilter(url.searchParams.get('risk') || undefined),
      new Date(),
    ),
    select: {
      createdAt: true,
      name: true,
      phone: true,
      email: true,
      objective: true,
      message: true,
      neighborhood: true,
      source: true,
      utmSource: true,
      utmMedium: true,
      utmCampaign: true,
      consent: true,
      status: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: 2000,
  });

  const rows = [
    [
      'Criado em',
      'Nome',
      'Telefone',
      'E-mail',
      'Objetivo',
      'Tipologia',
      'Região',
      'Origem',
      'UTM Source',
      'UTM Medium',
      'UTM Campaign',
      'Consentimento',
      'Estágio',
    ],
    ...leads.map((lead) =>
      [
        lead.createdAt.toISOString(),
        lead.name,
        lead.phone,
        lead.email,
        lead.objective,
        typologyFromMessage(lead.message),
        lead.neighborhood,
        lead.source,
        lead.utmSource,
        lead.utmMedium,
        lead.utmCampaign,
        lead.consent ? 'Sim' : 'Não',
        statusLabel(lead.status),
      ].map((value) => String(value ?? '')),
    ),
  ];

  if (url.searchParams.get('format') === 'xlsx') {
    return new Response(await leadExcelBuffer(rows), {
      headers: {
        'Content-Disposition': 'attachment; filename="leads-alpha.xlsx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Cache-Control': 'no-store',
      },
    });
  }
  const csv = rows.map(toCsvRow).join('\n');

  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Disposition': 'attachment; filename="leads-alpha.csv"',
      'Content-Type': 'text/csv; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
