import type { MetadataRoute } from 'next';

import { db } from '@/lib/db';
import { ARTICLE_REDIRECTS } from '@/lib/article-redirects';
import { buildCanonical } from '@/lib/seo';

export const dynamic = 'force-dynamic';

// Slugs antigos consolidados na Onda 1: continuam publicados no banco, mas
// o next.config redireciona cada um para o guia que o absorveu. URL
// redirecionada não vai para o sitemap — o Google não deve descobrir (e
// gastar crawl) numa URL que só devolve redirect.
const REDIRECTED_ARTICLE_SLUGS = new Set(
  ARTICLE_REDIRECTS.map((redirect) => redirect.source.replace(/^\/artigos\//u, '')),
);

const staticRoutes = [
  {
    path: '/',
    changeFrequency: 'weekly' as const,
    priority: 1,
  },
  {
    path: '/empreendimentos',
    changeFrequency: 'weekly' as const,
    priority: 0.9,
  },
  {
    path: '/colecoes',
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  },
  {
    path: '/artigos',
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  },
  {
    path: '/buscar',
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  },
  {
    path: '/descubra',
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  },
  {
    path: '/quem-somos',
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, neighborhoods, articles] = await Promise.all([
    db.project.findMany({
      where: {
        publishStatus: 'PUBLISHED',
      },
      select: {
        slug: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }),
    db.neighborhood.findMany({
      select: {
        slug: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }),
    db.article.findMany({
      where: {
        publishStatus: 'PUBLISHED',
      },
      select: {
        slug: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    }),
  ]);

  return [
    ...staticRoutes.map((route) => ({
      url: buildCanonical(route.path),
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...projects.map((project) => ({
      url: buildCanonical(`/empreendimentos/${project.slug}`),
      lastModified: project.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...neighborhoods.map((neighborhood) => ({
      url: buildCanonical(`/bairros/${neighborhood.slug}`),
      lastModified: neighborhood.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
    ...articles
      .filter((article) => !REDIRECTED_ARTICLE_SLUGS.has(article.slug))
      .map((article) => ({
        url: buildCanonical(`/artigos/${article.slug}`),
        lastModified: article.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
  ];
}
