// Desligamento da vitrine pública do /alpha — redirects permanentes para o
// site mãe (decisão do Waldir em 26/dez/2026).
//
// A cara pública do Alpha (home, empreendimentos, bairros, artigos) era um
// portal antigo abandonado, com produtos sem capa/foto. A vitrine oficial
// passou a ser o site mãe em WordPress (imoveisdealtopadraorio.com.br), com
// os portais de bairro (/leblon/, /ipanema/, /barra-da-tijuca/) e as páginas
// de produto. Quem cair em qualquer URL pública antiga do /alpha é
// direcionado para a página equivalente no site mãe — ou para a home do
// site mãe quando não há equivalente.
//
// Os destinos são URLs absolutas do site mãe (fora do basePath /alpha) de
// propósito: destino relativo seria resolvido dentro do próprio /alpha.
//
// O que NÃO entra aqui (segue funcionando, intocado):
// - /admin/**, /login, /recuperar-senha, /redefinir-senha e /api/** (o CRM);
// - /descadastrar-email (página funcional de descadastro dos e-mails de
//   campanha — os links já enviados nas campanhas precisam continuar
//   abrindo; redirecionar quebraria o opt-out);
// - /llms.txt, /manifest.webmanifest, /robots.txt e /sitemap.xml
//   (arquivos de máquina, não são páginas da vitrine).
//
// Ordem importa: o Next.js aplica o primeiro redirect que casa. As rotas
// específicas vêm primeiro; os padrões curinga (:slug) ficam no fim.

export interface MotherSiteRedirect {
  /** Caminho antigo no /alpha, sem o basePath. Ex.: /bairros/leblon */
  source: string;
  /** URL absoluta de destino no site mãe. */
  destination: string;
  /** Por que este destino (rastreabilidade da decisão). */
  reason: string;
}

const SITE = 'https://imoveisdealtopadraorio.com.br';

export const MOTHER_SITE_REDIRECTS: readonly MotherSiteRedirect[] = [
  // ── Páginas públicas fixas ──────────────────────────────────────────────
  {
    source: '/',
    destination: `${SITE}/`,
    reason: 'Home da vitrine antiga → home do site mãe',
  },
  {
    source: '/empreendimentos',
    destination: `${SITE}/`,
    reason: 'Índice de empreendimentos → home do site mãe (hub dos portais)',
  },
  {
    source: '/colecoes',
    destination: `${SITE}/`,
    reason: 'Coleções não têm equivalente no site mãe → home',
  },
  {
    source: '/artigos',
    destination: `${SITE}/`,
    reason: 'Índice de artigos → home do site mãe',
  },
  {
    source: '/bairros',
    destination: `${SITE}/`,
    reason: 'Índice de bairros → home do site mãe (hub dos portais)',
  },
  {
    source: '/buscar',
    destination: `${SITE}/`,
    reason: 'Busca antiga → home do site mãe (buscador novo é a Keila, no site mãe)',
  },
  {
    source: '/descubra',
    destination: `${SITE}/`,
    reason: 'Página de descoberta antiga → home do site mãe',
  },
  {
    source: '/quem-somos',
    destination: `${SITE}/`,
    reason: 'Institucional antigo → home do site mãe (bloco institucional atual)',
  },

  // ── Bairros → portal do bairro no site mãe ──────────────────────────────
  {
    source: '/bairros/leblon',
    destination: `${SITE}/leblon/`,
    reason: 'Portal do Leblon no site mãe',
  },
  {
    source: '/bairros/ipanema',
    destination: `${SITE}/ipanema/`,
    reason: 'Portal de Ipanema no site mãe',
  },
  {
    source: '/bairros/barra-da-tijuca',
    destination: `${SITE}/barra-da-tijuca/`,
    reason: 'Portal da Barra no site mãe',
  },
  {
    source: '/bairros/arpoador',
    destination: `${SITE}/ipanema/`,
    reason: 'Arpoador entra no portal de Ipanema (o produto do Arpoador é cartão de Ipanema)',
  },
  {
    source: '/bairros/ipanema-leblon',
    destination: `${SITE}/ipanema/`,
    reason: 'Bairro combinado do catálogo antigo → portal de Ipanema',
  },
  {
    source: '/bairros/flamengo',
    destination: `${SITE}/`,
    reason: 'Página combinada Catete/Flamengo/Botafogo/Humaitá ainda não está no ar → home',
  },
  {
    source: '/bairros/copacabana',
    destination: `${SITE}/`,
    reason: 'Portal de Copacabana ainda não existe no site mãe → home',
  },
  {
    source: '/bairros/laranjeiras',
    destination: `${SITE}/`,
    reason: 'Sem portal de Laranjeiras no site mãe → home',
  },

  // ── Empreendimentos → página do produto no site mãe ─────────────────────
  // Slugs conferidos um a um no site mãe (wp-json, 26/dez/2026).
  {
    source: '/empreendimentos/bruma-mozak',
    destination: `${SITE}/bruma-leblon-mozak/`,
    reason: 'Página do Bruma no site mãe',
  },
  {
    source: '/empreendimentos/guilherm-mozak',
    destination: `${SITE}/guilherm-leblon-mozak/`,
    reason: 'Página do Guilhem no site mãe',
  },
  {
    source: '/empreendimentos/paradis-mozak',
    destination: `${SITE}/paradis-leblon-mozak/`,
    reason: 'Página do Paradís no site mãe',
  },
  {
    source: '/empreendimentos/stay-360-leblon',
    destination: `${SITE}/stay-360-leblon/`,
    reason: 'Página do Stay 360 no site mãe',
  },
  {
    source: '/empreendimentos/vie-ipanema',
    destination: `${SITE}/vie-ipanema/`,
    reason: 'Página do Vie no site mãe',
  },
  {
    source: '/empreendimentos/parque-studios',
    destination: `${SITE}/parque-studios-ipanema/`,
    reason: 'Página do Parque Studios no site mãe',
  },
  {
    source: '/empreendimentos/be-in-rio-nascimento-silva-387',
    destination: `${SITE}/nascimentosilva/`,
    reason: 'Página do Nascimento Silva no site mãe',
  },
  {
    source: '/empreendimentos/be-in-rio-prudente-589',
    destination: `${SITE}/prudente589/`,
    reason: 'Página do Prudente 589 no site mãe',
  },
  {
    source: '/empreendimentos/be-in-rio-arpoador',
    destination: `${SITE}/arpoador/`,
    reason: 'Página do Be.in.Rio Arpoador no site mãe',
  },
  {
    source: '/empreendimentos/kronos-barra',
    destination: `${SITE}/kronos-by-sigma/`,
    reason: 'Landing do Kronos no site mãe',
  },
  {
    source: '/empreendimentos/green-park',
    destination: `${SITE}/green-park/`,
    reason: 'Página do Green Park no site mãe',
  },
  {
    source: '/empreendimentos/bennett-flamengo',
    destination: `${SITE}/bennett-flamento-tbg-btg/`,
    reason: 'Página do Bennett no site mãe (slug atual dela, com o erro conhecido)',
  },
  {
    source: '/empreendimentos/soul-rio-gago-coutinho',
    destination: `${SITE}/gagocoutinho/`,
    reason: 'Página do Soul Rio Gago Coutinho no site mãe',
  },
  {
    source: '/empreendimentos/be-in-rio-pompeu',
    destination: `${SITE}/pompeuloureiro/`,
    reason: 'Página do Be.in.Rio Pompeu Loureiro no site mãe',
  },
  {
    source: '/empreendimentos/be-in-rio-copacabana',
    destination: `${SITE}/studios-copacabana/`,
    reason: 'Página de studios de Copacabana no site mãe (equivalente mais próximo)',
  },

  // ── Guias fortes da Onda 1 → produto/portal equivalente no site mãe ─────
  // Os micro-artigos antigos já redirecionam para estes guias (ARTICLE_REDIRECTS);
  // daqui eles seguem para o equivalente no site mãe, em vez da home genérica.
  {
    source: '/artigos/green-park-barra-guia-completo',
    destination: `${SITE}/green-park/`,
    reason: 'Guia Green Park → página do produto no site mãe',
  },
  {
    source: '/artigos/kronos-barra-guia-completo',
    destination: `${SITE}/kronos-by-sigma/`,
    reason: 'Guia Kronos → landing do produto no site mãe',
  },
  {
    source: '/artigos/breeze-residencial-guia-completo',
    destination: `${SITE}/breezeresidencial/`,
    reason: 'Guia Breeze → página do produto no site mãe',
  },
  {
    source: '/artigos/paradis-mozak-leblon-guia-completo',
    destination: `${SITE}/paradis-leblon-mozak/`,
    reason: 'Guia Paradís → página do produto no site mãe',
  },
  {
    source: '/artigos/endless-peninsula-guia-completo',
    destination: `${SITE}/endless-peninsula/`,
    reason: 'Guia Endless → página do produto no site mãe',
  },
  {
    source: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    destination: `${SITE}/barra-da-tijuca/`,
    reason: 'Comparativo Golf Barra → portal da Barra no site mãe',
  },
  {
    source: '/artigos/studio-leblon-botafogo-guia',
    destination: `${SITE}/leblon/`,
    reason: 'Guia de studios Leblon/Botafogo → portal do Leblon no site mãe',
  },

  // ── Artigos recentes de prontos (dez/2026) → portal do bairro ───────────
  {
    source: '/artigos/aroazes-barra-olimpica-pronto',
    destination: `${SITE}/barra-da-tijuca/`,
    reason: 'Pronto da Barra Olímpica → portal da Barra',
  },
  {
    source: '/artigos/joao-lira-leblon-cobertura-pronto',
    destination: `${SITE}/leblon/`,
    reason: 'Pronto do Leblon → portal do Leblon',
  },
  {
    source: '/artigos/timoteo-da-costa-leblon-pronto',
    destination: `${SITE}/leblon/`,
    reason: 'Pronto do Leblon → portal do Leblon',
  },
  {
    source: '/artigos/redentor-ipanema-pronto',
    destination: `${SITE}/ipanema/`,
    reason: 'Pronto de Ipanema → portal de Ipanema',
  },
  {
    source: '/artigos/alberto-de-campos-ipanema-pronto',
    destination: `${SITE}/ipanema/`,
    reason: 'Pronto de Ipanema → portal de Ipanema',
  },
  {
    source: '/artigos/henrique-dumont-ipanema-pronto',
    destination: `${SITE}/ipanema/`,
    reason: 'Pronto de Ipanema → portal de Ipanema',
  },
  {
    source: '/artigos/riio-barra-investimento-patrimonio-comparativo-barra',
    destination: `${SITE}/riio-praia-da-barra/`,
    reason: 'Artigo do Riio → página do produto no site mãe',
  },

  // ── Curingas (sempre por último) ────────────────────────────────────────
  {
    source: '/empreendimentos/:slug',
    destination: `${SITE}/`,
    reason: 'Empreendimento sem página equivalente no site mãe → home',
  },
  {
    source: '/bairros/:slug',
    destination: `${SITE}/`,
    reason: 'Bairro sem portal equivalente no site mãe → home',
  },
  {
    source: '/artigos/:slug',
    destination: `${SITE}/`,
    reason: 'Artigo sem equivalente no site mãe → home (migração de artigos é frente separada)',
  },
];
