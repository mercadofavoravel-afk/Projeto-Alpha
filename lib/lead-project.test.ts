import { describe, expect, it } from 'vitest';

import { originProductNames, projectForLead, type ProjectCandidate } from './lead-project';

const projects: ProjectCandidate[] = [
  { id: 'p1', slug: 'kronos-by-tegra', name: 'Kronos by Tegra', shortName: 'Kronos' },
  { id: 'p2', slug: 'lumiere-studios', name: 'Lumière Studios Boutique', shortName: 'Lumière' },
  { id: 'p3', slug: 'breeze-inspire', name: 'Breeze Inspire Residence', shortName: null },
];

describe('projectForLead', () => {
  it('matches by article slug first', () => {
    expect(projectForLead({ articleSlug: 'breeze-inspire' }, projects)?.id).toBe('p3');
  });

  it('matches the product named in the site form source', () => {
    const lead = { source: 'Site | formulário Captação IAP — Kronos by Tegra' };
    expect(projectForLead(lead, projects)?.id).toBe('p1');
  });

  it('matches the product named in the message origin line, ignoring accents and case', () => {
    const lead = {
      message:
        'Lead do formulário do site (Captação IAP) — origem: LUMIERE STUDIOS BOUTIQUE.\nPontuação: 80.',
    };
    expect(projectForLead(lead, projects)?.id).toBe('p2');
  });

  it('matches by short name contained in the origin', () => {
    const lead = { source: 'Site | formulário Captação IAP — Kronos' };
    expect(projectForLead(lead, projects)?.id).toBe('p1');
  });

  it('returns null when nothing matches safely', () => {
    expect(projectForLead({ source: 'Indicação de amigo' }, projects)).toBeNull();
    expect(projectForLead({}, projects)).toBeNull();
  });
});

describe('originProductNames', () => {
  it('extracts content names and drops duplicates', () => {
    const lead = {
      source: 'Conteúdo | conteúdo: Kronos by Tegra | região: Barra da Tijuca',
      message: 'origem: Kronos by Tegra',
    };
    expect(originProductNames(lead)).toEqual(['Kronos by Tegra']);
  });
});
