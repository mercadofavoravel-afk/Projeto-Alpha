import type { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

// Vitrine pública do /alpha desligada (decisão do Waldir, 26/dez/2026):
// todas as URLs públicas — home, empreendimentos, coleções, bairros,
// artigos, buscar, descubra, quem-somos — redirecionam permanentemente
// para o site mãe (mapa em lib/mother-site-redirects.ts, ligado no
// next.config.ts). URL que só devolve redirect não entra no sitemap:
// o Google não deve gastar crawl nela. Por isso a lista é vazia.
export default function sitemap(): MetadataRoute.Sitemap {
  return [];
}
