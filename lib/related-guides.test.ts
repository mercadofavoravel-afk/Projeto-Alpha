import { describe, expect, it } from 'vitest';

import { GUIDE_SLUGS, RELATED_GUIDES, isBarraGuide, relatedGuideSlugsFor } from './related-guides';

describe('related guides', () => {
  it('cobre todos os guias publicados, sem auto-link e no máximo 3 por guia', () => {
    for (const slug of GUIDE_SLUGS) {
      const related = RELATED_GUIDES[slug];
      expect(related, slug).toBeDefined();
      expect(related.length, slug).toBeGreaterThan(0);
      expect(related.length, slug).toBeLessThanOrEqual(3);
      expect(related, slug).not.toContain(slug);
      expect(new Set(related).size, slug).toBe(related.length);
    }
  });

  it('só aponta para slugs de guias conhecidos', () => {
    const known = new Set<string>(GUIDE_SLUGS);
    for (const [slug, related] of Object.entries(RELATED_GUIDES)) {
      expect(known.has(slug), slug).toBe(true);
      for (const target of related) expect(known.has(target), target).toBe(true);
    }
  });

  it('linka o Claris a partir de todos os guias da Barra', () => {
    for (const slug of GUIDE_SLUGS) {
      if (!isBarraGuide(slug)) continue;
      expect(RELATED_GUIDES[slug]).toContain('claris-casa-e-clube-guia');
    }
  });

  it('devolve vazio para artigo fora do mapa', () => {
    expect(relatedGuideSlugsFor('artigo-antigo-qualquer')).toEqual([]);
  });
});
