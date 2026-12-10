// Links curados entre os guias fortes (Onda 1 + Claris). Daniel Sócrates:
// autoridade tópica se constrói com as páginas do mesmo assunto se
// linkando no meio do texto. A consulta automática por categoria voltava
// vazia para os guias (cada guia tem categoria própria), então o mapa é
// explícito, por região: o Claris é linkado a partir de todos os guias da
// Barra, e os guias de studio se linkam entre si. Só entram slugs de guias
// publicados; o título exibido vem do banco, nunca daqui.
export const GUIDE_SLUGS = [
  'green-park-barra-guia-completo',
  'endless-peninsula-guia-completo',
  'golf-barra-epic-icon-oceana-atlantico-comparativo',
  'quadra-copa-orla-copacabana-guia-completo',
  'comprar-studio-rio-de-janeiro-guia',
  'kronos-barra-guia-completo',
  'paradis-mozak-leblon-guia-completo',
  'cidade-arte-calper-guia-completo',
  'alphaville-barra-guia-completo',
  'studio-leblon-botafogo-guia',
  'breeze-residencial-guia-completo',
  'claris-casa-e-clube-guia',
] as const;

export type GuideSlug = (typeof GUIDE_SLUGS)[number];

const BARRA_GUIDES: readonly GuideSlug[] = [
  'green-park-barra-guia-completo',
  'endless-peninsula-guia-completo',
  'golf-barra-epic-icon-oceana-atlantico-comparativo',
  'kronos-barra-guia-completo',
  'cidade-arte-calper-guia-completo',
  'breeze-residencial-guia-completo',
  'alphaville-barra-guia-completo',
];

export const RELATED_GUIDES: Readonly<Record<GuideSlug, readonly GuideSlug[]>> = {
  'green-park-barra-guia-completo': [
    'claris-casa-e-clube-guia',
    'endless-peninsula-guia-completo',
    'kronos-barra-guia-completo',
  ],
  'endless-peninsula-guia-completo': [
    'claris-casa-e-clube-guia',
    'green-park-barra-guia-completo',
    'kronos-barra-guia-completo',
  ],
  'golf-barra-epic-icon-oceana-atlantico-comparativo': [
    'claris-casa-e-clube-guia',
    'endless-peninsula-guia-completo',
    'kronos-barra-guia-completo',
  ],
  'quadra-copa-orla-copacabana-guia-completo': [
    'comprar-studio-rio-de-janeiro-guia',
    'studio-leblon-botafogo-guia',
    'paradis-mozak-leblon-guia-completo',
  ],
  'comprar-studio-rio-de-janeiro-guia': [
    'studio-leblon-botafogo-guia',
    'breeze-residencial-guia-completo',
    'quadra-copa-orla-copacabana-guia-completo',
  ],
  'kronos-barra-guia-completo': [
    'claris-casa-e-clube-guia',
    'green-park-barra-guia-completo',
    'endless-peninsula-guia-completo',
  ],
  'paradis-mozak-leblon-guia-completo': [
    'studio-leblon-botafogo-guia',
    'comprar-studio-rio-de-janeiro-guia',
    'quadra-copa-orla-copacabana-guia-completo',
  ],
  'cidade-arte-calper-guia-completo': [
    'claris-casa-e-clube-guia',
    'breeze-residencial-guia-completo',
    'green-park-barra-guia-completo',
  ],
  'alphaville-barra-guia-completo': [
    'claris-casa-e-clube-guia',
    'green-park-barra-guia-completo',
    'endless-peninsula-guia-completo',
  ],
  'studio-leblon-botafogo-guia': [
    'paradis-mozak-leblon-guia-completo',
    'comprar-studio-rio-de-janeiro-guia',
    'quadra-copa-orla-copacabana-guia-completo',
  ],
  'breeze-residencial-guia-completo': [
    'claris-casa-e-clube-guia',
    'cidade-arte-calper-guia-completo',
    'green-park-barra-guia-completo',
  ],
  'claris-casa-e-clube-guia': [
    'green-park-barra-guia-completo',
    'endless-peninsula-guia-completo',
    'alphaville-barra-guia-completo',
  ],
};

export function relatedGuideSlugsFor(slug: string): readonly GuideSlug[] {
  return (RELATED_GUIDES as Readonly<Record<string, readonly GuideSlug[]>>)[slug] ?? [];
}

export function isBarraGuide(slug: string): boolean {
  return (BARRA_GUIDES as readonly string[]).includes(slug);
}
