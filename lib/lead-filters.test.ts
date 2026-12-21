import {
  buildLeadWhere,
  leadWithoutNeighborhood,
  parseLeadFilters,
  statusLabel,
} from './lead-filters';

import { describe, expect, it } from 'vitest';

describe('lead filters', () => {
  it('keeps only supported filters', () => {
    expect(
      parseLeadFilters({
        channel: 'organic',
        campaign: ' Forms Leads Ipanema ',
        status: 'QUALIFIED',
        responsible: 'corretor-1',
      }),
    ).toEqual({
      channel: 'organic',
      campaign: 'Forms Leads Ipanema',
      status: 'QUALIFIED',
      responsible: 'corretor-1',
    });

    expect(parseLeadFilters({ channel: 'unknown', status: 'INVALID' })).toEqual({});
  });

  it('uses measured UTM medium for the organic filter', () => {
    expect(
      buildLeadWhere({
        channel: 'organic',
        campaign: 'ipanema',
        status: 'QUALIFIED',
      }),
    ).toEqual({
      utmMedium: 'organic',
      status: 'QUALIFIED',
      utmCampaign: {
        contains: 'ipanema',
        mode: 'insensitive',
      },
    });
  });

  it('filters the same responsible professional in the panel and CSV export', () => {
    expect(buildLeadWhere(parseLeadFilters({ responsible: ' corretor-1 ' }))).toEqual({
      assignedToId: 'corretor-1',
    });
  });

  it('keeps a campaign term when the campaign channel is selected', () => {
    expect(buildLeadWhere({ channel: 'campaign', campaign: 'ipanema' })).toEqual({
      utmCampaign: { contains: 'ipanema', mode: 'insensitive' },
    });
  });

  it('searches by name, phone (also digits only) or email', () => {
    expect(buildLeadWhere(parseLeadFilters({ q: ' (21) 90000 ' }))).toEqual({
      OR: [
        { name: { contains: '(21) 90000', mode: 'insensitive' } },
        { phone: { contains: '(21) 90000' } },
        { phone: { contains: '2190000' } },
        { email: { contains: '(21) 90000', mode: 'insensitive' } },
      ],
    });
    expect(parseLeadFilters({ q: '   ' })).toEqual({});
  });

  it('filters by neighborhood and by leads without a neighborhood', () => {
    expect(buildLeadWhere(parseLeadFilters({ neighborhood: ' Leblon ' }))).toEqual({
      neighborhood: { equals: 'Leblon', mode: 'insensitive' },
    });
    expect(buildLeadWhere({ neighborhood: leadWithoutNeighborhood })).toEqual({
      neighborhood: null,
    });
  });

  it('labels CRM stages in Portuguese', () => {
    expect(statusLabel('VISIT_SCHEDULED')).toBe('Visita agendada');
  });
});
