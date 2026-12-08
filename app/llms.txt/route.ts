import { buildCanonical, siteConfig } from '@/lib/seo';

export const dynamic = 'force-static';

const mainPages: Array<{ path: string; name: string; description: string }> = [
  {
    path: '/',
    name: 'Início',
    description: 'Página inicial da curadoria de imóveis de alto padrão no Rio de Janeiro.',
  },
  {
    path: '/empreendimentos',
    name: 'Empreendimentos',
    description: 'Empreendimentos de alto padrão selecionados pela curadoria.',
  },
  {
    path: '/bairros',
    name: 'Bairros',
    description: 'Bairros do Rio de Janeiro cobertos pela curadoria, com inteligência local.',
  },
  {
    path: '/colecoes',
    name: 'Coleções',
    description: 'Coleções editoriais de imóveis reunidas por estilo, localização e objetivo.',
  },
  {
    path: '/artigos',
    name: 'Conteúdos',
    description: 'Guias e conteúdos imobiliários da Imóveis de Alto Padrão Rio.',
  },
  {
    path: '/buscar',
    name: 'Buscar',
    description: 'Busca de imóveis de alto padrão no Rio de Janeiro.',
  },
  {
    path: '/descubra',
    name: 'Descubra',
    description: 'Quiz de descoberta para receber uma seleção personalizada de imóveis.',
  },
  {
    path: '/quem-somos',
    name: 'Quem somos',
    description: 'Sobre a Imóveis de Alto Padrão Rio e seu atendimento.',
  },
];

export function GET() {
  const lines = [
    '# Imóveis de Alto Padrão Rio',
    '',
    `> ${siteConfig.description}`,
    '',
    '## Páginas principais',
    '',
    ...mainPages.map(
      (page) => `- [${page.name}](${buildCanonical(page.path)}): ${page.description}`,
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
