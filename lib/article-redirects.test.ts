import { describe, expect, it } from 'vitest';

import { ARTICLE_REDIRECTS } from '@/lib/article-redirects';

// Guias da Onda 1 (plano de consolidação de 08/dez/2026, §3). O Guia 12
// (Claris) não tem redirects — nasce do zero.
const GUIDE_DESTINATIONS = new Map([
  ['Guia 1 — Green Park', '/artigos/green-park-barra-guia-completo'],
  ['Guia 2 — Endless Península', '/artigos/endless-peninsula-guia-completo'],
  ['Guia 3 — Golf Barra', '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo'],
  ['Guia 4 — Quadra Copa / Copacabana 437', '/artigos/quadra-copa-orla-copacabana-guia-completo'],
  ['Guia 5 — Studio no Rio (hub)', '/artigos/comprar-studio-rio-de-janeiro-guia'],
  ['Guia 6 — Kronos Barra', '/artigos/kronos-barra-guia-completo'],
  ['Guia 7 — Paradís Mozak', '/artigos/paradis-mozak-leblon-guia-completo'],
  ['Guia 8 — Cidade Arte (+ Arte Wood/Wave)', '/artigos/cidade-arte-calper-guia-completo'],
  ['Guia 9 — Alphaville Barra', '/artigos/alphaville-barra-guia-completo'],
  ['Guia 10 — Studios do Leblon e Botafogo', '/artigos/studio-leblon-botafogo-guia'],
  ['Guia 11 — Breeze', '/artigos/breeze-residencial-guia-completo'],
]);

const EXPECTED_COUNTS = new Map([
  ['Guia 1 — Green Park', 36],
  ['Guia 2 — Endless Península', 28],
  ['Guia 3 — Golf Barra', 62],
  ['Guia 4 — Quadra Copa / Copacabana 437', 26],
  ['Guia 5 — Studio no Rio (hub)', 82],
  ['Guia 6 — Kronos Barra', 19],
  ['Guia 7 — Paradís Mozak', 5],
  ['Guia 8 — Cidade Arte (+ Arte Wood/Wave)', 28],
  ['Guia 9 — Alphaville Barra', 30],
  ['Guia 10 — Studios do Leblon e Botafogo', 49],
  ['Guia 11 — Breeze', 1],
]);

describe('ARTICLE_REDIRECTS (Onda 1 — consolidação dos artigos)', () => {
  it('tem 366 redirects (total do Apêndice A após as decisões dos 12 slugs)', () => {
    expect(ARTICLE_REDIRECTS).toHaveLength(366);
  });

  it('tem a contagem esperada por guia', () => {
    const counts = new Map<string, number>();
    for (const r of ARTICLE_REDIRECTS) {
      counts.set(r.guide, (counts.get(r.guide) ?? 0) + 1);
    }
    expect(Object.fromEntries(counts)).toEqual(Object.fromEntries(EXPECTED_COUNTS));
  });

  it('não tem source duplicado', () => {
    const sources = ARTICLE_REDIRECTS.map((r) => r.source);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it('todos os sources são slugs de artigo, sem basePath', () => {
    for (const r of ARTICLE_REDIRECTS) {
      expect(r.source).toMatch(/^\/artigos\/[a-z0-9][a-z0-9-]*$/);
      expect(r.source).not.toMatch(/^\/alpha\//);
    }
  });

  it('todo destino é o guia do Apêndice A correspondente', () => {
    for (const r of ARTICLE_REDIRECTS) {
      expect(GUIDE_DESTINATIONS.get(r.guide)).toBe(r.destination);
    }
  });

  it('nenhum redirect aponta para ele mesmo nem para outro slug antigo', () => {
    const sources = new Set(ARTICLE_REDIRECTS.map((r) => r.source));
    for (const r of ARTICLE_REDIRECTS) {
      expect(r.destination).not.toBe(r.source);
      expect(sources.has(r.destination)).toBe(false);
    }
  });

  it('os 3 slugs Iconyc Botafogo vão para o Guia 10, não para o Guia 3', () => {
    const iconyc = ARTICLE_REDIRECTS.filter((r) => r.source.includes('iconyc-botafogo'));
    expect(iconyc).toHaveLength(3);
    for (const r of iconyc) {
      expect(r.guide).toBe('Guia 10 — Studios do Leblon e Botafogo');
    }
  });
});
