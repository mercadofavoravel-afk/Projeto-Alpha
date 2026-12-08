import type { MetadataRoute } from 'next';
import { alphaPath } from '@/lib/public-path';
import { buildCanonical } from '@/lib/seo';

const disallowedPaths = ['/admin/', '/api/', '/login', '/recuperar-senha', '/redefinir-senha'].map(
  alphaPath,
);

// Crawlers de busca de IA liberados apenas nos caminhos públicos do /alpha.
// Atenção: os crawlers consultam o robots.txt da RAIZ do domínio, gerenciado
// pelo Cloudflare e fora deste repositório — a lista da raiz também precisa
// ser revisada no Cloudflare para que esta liberação tenha efeito real.
const aiSearchCrawlers = [
  'GPTBot',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'Google-Extended',
  'CCBot',
  'PerplexityBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: alphaPath('/'),
        disallow: disallowedPaths,
      },
      ...aiSearchCrawlers.map((userAgent) => ({
        userAgent,
        allow: alphaPath('/'),
        disallow: disallowedPaths,
      })),
    ],
    sitemap: buildCanonical('/sitemap.xml'),
    host: buildCanonical('/'),
  };
}
