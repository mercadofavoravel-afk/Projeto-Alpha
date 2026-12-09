import type { NextConfig } from 'next';

import { ARTICLE_REDIRECTS } from './lib/article-redirects';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

function getBasePath() {
  const configured = process.env.NEXT_PUBLIC_ALPHA_BASE_PATH;
  const normalized =
    configured?.trim().replace(/^\/+|\/+$/g, '') ??
    (process.env.NODE_ENV === 'production' ? 'alpha' : '');
  return normalized ? `/${normalized}` : undefined;
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  basePath: getBasePath(),
  images: { unoptimized: true },
  async redirects() {
    return [
      {
        source: '/sobre',
        destination: '/quem-somos',
        permanent: true,
      },
      // Onda 1 de consolidação dos artigos (368 redirects 301): cada
      // micro-artigo antigo aponta para o guia forte que o absorveu.
      // Fonte: data/article-redirects.csv (gerado em lib/article-redirects.ts).
      // ATENÇÃO: só ativar junto com a publicação de cada guia — hoje os
      // guias ainda não existem como artigos publicados (ver plano, §4).
      ...ARTICLE_REDIRECTS.map((entry) => ({
        source: entry.source,
        destination: entry.destination,
        permanent: true,
      })),
    ];
  },
  experimental: {
    serverActions: {
      // The public site proxies /alpha to Vercel, which replaces x-forwarded-host.
      // Permit form actions only from the two official site hostnames.
      allowedOrigins: ['imoveisdealtopadraorio.com.br', 'www.imoveisdealtopadraorio.com.br'],
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
