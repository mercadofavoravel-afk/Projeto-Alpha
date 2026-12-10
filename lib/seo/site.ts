export const siteConfig = {
  name: 'Imóveis de Alto Padrão Rio',
  shortName: 'Projeto ALPHA',
  legalName: 'Imóveis de Alto Padrão Investimentos Imobiliários Ltda',
  description:
    'Curadoria de imóveis de alto padrão no Rio de Janeiro, com empreendimentos selecionados, busca inteligente e atendimento especializado.',
  locale: 'pt_BR',
  language: 'pt-BR',
  defaultImage: '/images/vie-01.jpg',
  twitterHandle: process.env.NEXT_PUBLIC_TWITTER_HANDLE?.trim() || undefined,
  // Telefone comercial (WhatsApp). Verificado no site e nas bios.
  telephone: '+55 21 96426-1042',
  // Endereço do rodapé do site-mãe, conferido com os sites de CNPJ (10/dez/2026).
  address: {
    streetAddress: 'Av. Almirante Júlio de Sá Bierrenbach, 200, Bloco B, Sala 237',
    addressLocality: 'Rio de Janeiro',
    addressNeighborhood: 'Jacarepaguá',
    addressRegion: 'RJ',
    postalCode: '22775-028',
    addressCountry: 'BR',
  },
  // Só perfis com URL confirmada em fonte pública (10/dez/2026). Facebook e
  // LinkedIn não entraram: a página do Facebook não foi encontrada em busca
  // pública e não há LinkedIn da empresa — incluir só após confirmação.
  sameAs: [
    'https://www.instagram.com/imoveisdealtopadrao_rio',
    'https://www.tiktok.com/@imoveisdealtopadraorio',
    'https://www.youtube.com/@imoveisdealtopadraoriolanc1316',
  ],
} as const;
