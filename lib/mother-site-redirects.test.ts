import { describe, expect, it } from 'vitest';

import projects from '@/data/projects.json';

import { MOTHER_SITE_REDIRECTS } from '@/lib/mother-site-redirects';

const SITE_PREFIX = 'https://imoveisdealtopadraorio.com.br';

// Prefixos que são do CRM/funcionamento e NUNCA podem virar redirect da
// vitrine: o desligamento é só da cara pública.
const PROTECTED_PREFIXES = [
  '/admin',
  '/login',
  '/recuperar-senha',
  '/redefinir-senha',
  '/api',
  '/descadastrar-email',
  '/llms.txt',
  '/manifest.webmanifest',
];

describe('MOTHER_SITE_REDIRECTS (desligamento da vitrine pública do /alpha)', () => {
  it('todo destino é URL absoluta do site mãe oficial', () => {
    for (const redirect of MOTHER_SITE_REDIRECTS) {
      expect(redirect.destination.startsWith(`${SITE_PREFIX}/`)).toBe(true);
    }
  });

  it('nenhuma origem toca em rota protegida (CRM, login, API, descadastro)', () => {
    for (const redirect of MOTHER_SITE_REDIRECTS) {
      for (const prefix of PROTECTED_PREFIXES) {
        expect(redirect.source === prefix || redirect.source.startsWith(`${prefix}/`)).toBe(false);
      }
    }
  });

  it('não há origens duplicadas', () => {
    const sources = MOTHER_SITE_REDIRECTS.map((redirect) => redirect.source);
    expect(new Set(sources).size).toBe(sources.length);
  });

  it('os curingas (:slug) vêm depois de todas as rotas específicas do mesmo grupo', () => {
    const groups = ['/empreendimentos/', '/bairros/', '/artigos/'];
    for (const group of groups) {
      const wildcard = MOTHER_SITE_REDIRECTS.findIndex(
        (redirect) => redirect.source === `${group}:slug`,
      );
      expect(wildcard).toBeGreaterThan(-1);
      MOTHER_SITE_REDIRECTS.forEach((redirect, index) => {
        if (redirect.source.startsWith(group) && !redirect.source.includes(':')) {
          expect(index).toBeLessThan(wildcard);
        }
      });
    }
  });

  it('todo empreendimento do catálogo (data/projects.json) tem redirect específico', () => {
    const specific = new Set(
      MOTHER_SITE_REDIRECTS.filter(
        (redirect) =>
          redirect.source.startsWith('/empreendimentos/') && !redirect.source.includes(':'),
      ).map((redirect) => redirect.source),
    );
    for (const project of projects) {
      expect(specific.has(`/empreendimentos/${project.slug}`)).toBe(true);
    }
  });

  it('os três portais prontos do site mãe recebem os bairros certos', () => {
    const bySource = new Map(
      MOTHER_SITE_REDIRECTS.map((redirect) => [redirect.source, redirect.destination]),
    );
    expect(bySource.get('/bairros/leblon')).toBe(`${SITE_PREFIX}/leblon/`);
    expect(bySource.get('/bairros/ipanema')).toBe(`${SITE_PREFIX}/ipanema/`);
    expect(bySource.get('/bairros/barra-da-tijuca')).toBe(`${SITE_PREFIX}/barra-da-tijuca/`);
    expect(bySource.get('/')).toBe(`${SITE_PREFIX}/`);
  });
});
