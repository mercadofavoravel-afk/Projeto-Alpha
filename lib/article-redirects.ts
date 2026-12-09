// GERADO por scripts/generate-article-redirects.mjs a partir de
// data/article-redirects.csv — NÃO editar à mão.
//
// Redirects 301 da Onda 1 de consolidação dos artigos (Apêndice A do plano
// de consolidação de 08/dez/2026): cada micro-artigo antigo aponta para o
// guia forte que o absorveu. Os guias ainda não existem como artigos
// publicados — estes redirects só devem ir ao ar junto com a publicação
// de cada guia (ver plano, §4, regra de ouro).
//
// Como o site usa basePath /alpha em produção, os paths aqui NÃO incluem
// o prefixo /alpha: o Next.js o adiciona automaticamente.
//
// Total: 368 redirects (12 marcados a-decidir no CSV).

export interface ArticleRedirect {
  /** Caminho antigo, sem o basePath. Ex.: /artigos/green-park-... */
  source: string;
  /** Guia de destino, sem o basePath. Ex.: /artigos/green-park-barra-guia-completo */
  destination: string;
  /** Guia (para rastreabilidade ao plano). Ex.: Guia 1 — Green Park */
  guide: string;
}

export const ARTICLE_REDIRECTS: readonly ArticleRedirect[] = [
  {
    source: '/artigos/alphaville-barra-casa-arquitetura-luz-circulacao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-automacao-controles-uso',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-closet-casal-organizacao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-despensa-estoque-domestico',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-escada-rotina-vertical',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-escritorio-reservado-trabalho',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-familia-geracoes-ambientes',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-garagem-carros-grandes',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-gourmet-cozinha-area-externa',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-horta-sol-uso-jardim',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-hospedes-bagagens-estadia',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-jardim-rotina-familia',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-lavanderia-circulacao-servico',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-mobiliada-itens-incluidos',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-musica-isolamento-ambientes',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-piscina-area-externa-uso',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-pronta-lote-projeto-comparacao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-suite-terreo-visitas-conforto',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-suites-privacidade-distribuicao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-casa-terraco-acesso-manutencao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-comparar-casas-potencial-adaptacao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-comprar-casa-consorcio-contemplado',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-confira-regras-planejar-reforma',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-negociacao-casa-documentacao-completa',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-perguntar-intervencoes-realizadas',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/alphaville-barra-planeje-compra-casa-condominio',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/apartamento-abm-rotina-turnos',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/apartamento-green-park-comparar-luz-visita',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/apartamento-green-park-tomadas-pontos-tecnicos',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/apartamento-peninsula-colecoes-objetos-especiais',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/area-de-servico-separada-ou-integrada-ipanema',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/arte-wave-auditorio-sky-lounge-encontros',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wave-cidade-arte-lazer-escolha-imovel',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wave-fechadura-smart-aplicativo-acesso',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wave-lavanderia-compartilhada-unidade-compacta',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wave-mudanca-medidas-moveis-acessos',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wave-parque-inclusivo-play-kids-familia',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wave-quadras-esporte-amigos',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-cidade-arte-apartamento-2-3-quartos',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-cidade-arte-studio-rotina-pratica',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-double-suite-ou-studio-compra-compacta',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-fechadura-smart-organizar-acessos',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-medicao-individual-agua-reaproveitamento-chuva',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-piscina-raia-ou-biribol-lazer',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-studio-padrao-ou-penthouse-studio',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-townhouse-ou-studio-moradia-longa',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/arte-wood-up-garden-avaliar-area-interna-externa',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/atlantico-golf-apartamento-filhos-saem-casa',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atlantico-golf-area-verde-nove-mil-seguranca-hagana',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atlantico-golf-mudanca-2026-etapa-compra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atlantico-golf-piscina-coberta-climatizada-natacao',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atlantico-golf-pista-skate-adolescentes',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atlantico-golf-tres-quatro-suites-reunir-familia',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atlantico-golf-wine-bar-receber-amigos',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/atoba-leblon-13-unidades-condominio-studio',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/atoba-leblon-cobogo-daniel-senise-studio',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/atoba-leblon-studio-pronto-visita-documentos',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/barra-apartamento-duas-suites-banho-simultaneo',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/barra-apartamento-varanda-gourmet-cozinha-receber',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/barra-olimpica-breeze-custo-ate-entrega',
    destination: '/artigos/breeze-residencial-guia-completo',
    guide: 'Guia 11 — Breeze',
  },
  {
    source: '/artigos/botafogo-apartamento-com-ou-sem-vaga-metro-custo',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-apartamento-perto-metro-rua-e-rotina',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-apartamento-varanda-receber-amigos-planta',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-dois-ou-tres-quartos-custo-por-ambiente-util',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-home-office-dependencia-ou-planta-integrada',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-lavabo-ou-segundo-banheiro-completo',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-segunda-residencia-manutencao-ausencia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/botafogo-studio-comprador-exterior-documentos-visita',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/botafogo-studio-planta-cama-armario-circulacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/botafogo-studio-segunda-residencia-chaveiro-manutencao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/botafogo-suite-ou-dois-quartos-banheiro-social',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/bruma-leblon-um-apartamento-por-andar-privacidade',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/casa-alphaville-barra-compare-espaco-externo-plano-uso',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/casa-alphaville-barra-vistoria-sistemas-essenciais',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/centro-rio-central-ou-cinelandia-studio',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/centro-rio-studio-bicicleta-equipamentos-armazenamento',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/centro-rio-studio-integrado-ou-quarto-separado',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/centro-rio-studio-lavanderia-compartilhada-maquina-propria',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/centro-rio-studio-mesa-refeicoes-dobravel',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/centro-rio-studio-predio-novo-ou-adaptado',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/centro-rio-studio-segunda-residencia-fechamento-ausencia',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/centro-rio-studio-videochamadas-fundo-privacidade',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/cidade-arte-apartamento-acessibilidade-futura',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-calper-comparacao-projetos-antes-visita',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-calper-escolher-wood-wave-design-botanica',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-calper-pagamento-entrada-financiamento',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-comparar-projetos-casa-compartilhada',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-custos-aquisicao-alem-valor-negociado',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-incidencia-luz-unidade-horarios',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-onibus-exclusivo-deslocamento-sem-carro',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-parque-inclusivo-rotina-familia',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cidade-arte-quadras-pistas-rotina-esportiva',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/cobertura-green-park-lazer-privativo-area-interna',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/cobertura-linear-atlantico-golf-um-pavimento',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/comprar-alphaville-barra-avalie-acessos-casa',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/comprar-casa-alphaville-barra-terreno-implantacao',
    destination: '/artigos/alphaville-barra-guia-completo',
    guide: 'Guia 9 — Alphaville Barra',
  },
  {
    source: '/artigos/comprar-cidade-arte-memorial-apresentacao',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/comprar-green-park-atas-previsoes-despesas',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/comprar-green-park-custo-adaptacao-inicial',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/comprar-green-park-reformas-anteriores',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/comprar-peninsula-filhos-escola-roteiro-visita',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/comprar-regiao-golf-custo-adaptar-ambientes',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/comprar-studio-botafogo-debitos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-centro-rio-mobiliario-indispensavel',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-centro-rio-riscos-documentais',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-copacabana-acessibilidade',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-copacabana-custos-alem-valor',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-copacabana-planejar-mudanca',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-flamengo-custo-adaptacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-flamengo-prioridades-negociacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-ipanema-itens-inclusos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-ipanema-proposta-escritura',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-leblon-flexibilidade-adaptacoes',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/comprar-studio-leblon-regras-obras',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/comprar-studio-porto-maravilha-regras-uso-residencial',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/comprar-studio-porto-maravilha-uso-acessivel',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/copacabana-437-arquitetura-bassan-feu-projeto',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-cardeal-arcoverde-base-trabalho',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-compras-alimentos-rotina-studio',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-dois-elevadores-circulacao',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-fluxo-950-mil-mensais-anuais-chaves',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-lojas-terreo-acesso-residencial',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-quadra-praia-sem-frente-mar',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-roxy-dinner-show-segunda-residencia',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-studio-garden-area-externa',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/copacabana-437-teatro-fernanda-montenegro-palace',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/endless-peninsula-2-3-4-quartos-moradores',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-bar-piscina-minimercado-conveniencia',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-brinquedoteca-playground-teen',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-comprar-unidade-rotina',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-concierge-central-encomendas-rotina',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-coworking-rotina-reunioes',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-dois-quartos-70m-planta-rotina',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-fitness-quadra-spa-recuperacao',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-garden-cobertura-linear-duplex',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-gourmet-churrasqueira-salao-festas',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-home-office-dois-adultos-planta',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-oito-mil-metros-lazer-uso-real',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-paisagismo-edsa-experiencia-moradia',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-personalizacao-planta-prazos',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-piscina-agua-salgada-perguntas',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-piscina-indoor-raia-25m-treino',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-piscinas-agua-salgada-indoor-raia',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-quadra-areia-recreativa-escolha',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-quatro-piscinas-perfil-uso',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-quatro-quartos-118-131m-diferenca',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-recarga-carros-bikes-eletricas',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-rua-tamarindos-55-visita',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-solarium-sauna-spa-sequencia',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/endless-peninsula-tres-quartos-90m-familia-transicao',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
  {
    source: '/artigos/epic-golf-beach-play-criancas-agua-areia',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-coworking-duas-salas-reuniao-trabalho-hibrido',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-duas-torres-escala-condominio',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-duas-tres-suites-proxima-casa-barra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-em-obras-planejar-compra-mudanca',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-endereco-obra-lounge-vendas-visita',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-energia-solar-agua-chuva-custo-comum',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-espaco-conteudo-equipamentos-gravacao',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-garden-house-ou-cobertura-piscina-privativa',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-garden-house-piscina-privativa-escolha',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-gestao-cia-athletica-escopo',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-patrimar-access-chegada-segura-portaria',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-pista-cooper-quadras-rotina-esportiva',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-pool-house-piscina-churrasqueira-receber',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-prazo-contrato-etapas-compra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-raia-25-metros-jet-swim-rotina-natacao',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-seguranca-acessos-delivery-emergencia-piscinas',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-servicos-pay-per-use-custo-condominio',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-spa-beauty-servico-terceirizado-custos',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/epic-golf-tool-sharing-ferramentas-manutencao-apartamento',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/gavea-apartamento-trajeto-leblon-jardim-botanico',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/green-park-1000-rio2-202-linear-cinco-quartos',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-2-ou-3-quartos-familia-home-office',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-apartamento-familia-reconstituida',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-barra-balsa-deck-aprovacao-mobilidade',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-barra-planta-tipo-ou-garden',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-bloco-1-dois-quartos-planta-compacta',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-bloco-2-tres-quartos-circulacao-sala',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-bloco-4-garden-area-interna-externa',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-bloco-6-cobertura-espaco-pavimentos',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-blocos-3-5-dois-quartos-comparacao',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-casal-duas-rotinas-apartamento',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-comparar-plantas-moveis-existentes',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-comprar-apartamento-saldo-devedor-vendedor',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-condominio-clube-orcamento-servicos',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-cozinha-rotina-escolher-apartamento',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-criancas-quarto-brincar-planta',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-entregas-compras-organizacao-apartamento',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-lavanderia-armazenamento-escolha-imovel',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-lazer-condominio-rotina-familia',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-planejar-mudanca-criancas-escolares',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-planta-familia-rotina-cuidados',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-posicao-quarto-descanso-compra',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-quarto-hospedes-receber-pais',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-rooftop-bloco-1-acesso-condominio',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-troca-apartamento-venda-imovel-atual',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-vagas-garagem-documentacao-unidade',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-varanda-fechamento-projeto-regras',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/green-park-visita-prioridades-acessibilidade',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/guilhem-leblon-coworking-reuniao-privacidade',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-delivery-center-segunda-residencia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-double-suite-entradas-independentes-privacidade',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-lavanderia-coletiva-area-servico-moradia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-pranchario-bicicletario-garagem',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-rooftop-duas-piscinas-studio',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-studio-comprador-exterior-visita-remota',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-leblon-studio-cozinha-uso-segunda-residencia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-mozak-studio-ou-double-suite-uso-planta-leblon',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/guilhem-ou-paradis-leblon-mesma-rua-rotinas-diferentes',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/icon-golf-78-128m-dois-quartos-tres-suites',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-balsa-beach-point-beach-car-condicoes',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-cobertura-linear-sem-escada',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-edge-preliminar-certificacao-projeto',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-esporte-rotina-apartamento-barra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-feu-armentano-benedito-abbud-projeto',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-garden-house-terraco-cobertura-comparar',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-hidrometro-individual-consumo-apartamento',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-i-storage-entregas-rotina-compras',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-julho-2026-obra-etapas-planejar-compra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-lavanderia-busca-entrega-rotina',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-pet-place-dog-walker-compra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-golf-planta-circulacao-carrinho-bebe',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/icon-ou-epic-golf-comparar-plantas-moradia',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/iconyc-botafogo-coworking-studio-trabalho-hibrido',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/iconyc-botafogo-pronto-morar-studio-visita',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/iconyc-botafogo-studio-37m-tipologia-real',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/ipanema-studio-bancada-trabalho-refeicoes-espaco',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/ipanema-studio-casal-horarios-diferentes-organizacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/ipanema-studio-cozinha-estadias-longas-refeicoes',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/ipanema-studio-entrada-pos-praia-organizacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/ipanema-studio-mesa-refeicoes-circulacao-casal',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/ipanema-studio-segunda-residencia-armarios-uso-pessoal',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/kronos-194-apartamentos-26-pavimentos-escala-condominio',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-abm-endereco-praia-rotina-compra',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-academia-152m-fitness-externo-yoga-pilates',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-arquitetura-interiores-paisagismo-autorias',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-academia-varanda-sala-multiuso',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-apartamento-ou-cobertura-custos',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-ate-duas-vagas-unidade-documentos',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-blue-zone-bem-estar-entrega-rotina',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-espacos-receber-salao-varanda-pergola',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-piscina-coberta-spa-dias-chuva',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-quartos-rooftop-area-privativa',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-barra-sala-reuniao-home-office-clientes',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-brinquedoteca-varanda-playground-criancas',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-mini-market-central-encomendas-rotina',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-paineis-solares-energia-areas-comuns-condominio',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-perto-lucio-costa-morar-posto-6',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-rooftop-cervejeiras-adega-sinuca-encontros',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/kronos-spa-saunas-ducha-massagem-recuperacao',
    destination: '/artigos/kronos-barra-guia-completo',
    guide: 'Guia 6 — Kronos Barra',
  },
  {
    source: '/artigos/leblon-bruma-suites-area-privativa-custo-obra',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/leblon-studio-marcenaria-cama-espaco-multiuso',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/leblon-studio-pet-descanso-higiene-organizacao',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/lucio-costa-apartamento-volta-praia-areia',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/oceana-golf-194-268m-coberturas-396-547m',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-adega-colecao-vinhos-moradia',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-aspiracao-central-preparacao-unidade',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-espelho-dagua-120m-piscinas-uso',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-gerador-elevadores-areas-comuns',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-grab-and-go-minimercado',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-pilates-crossfit-academia-treino',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-quatro-suites-morar-receber-privacidade',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-residencia-pronta-compra-mudanca',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-sala-motoristas-acesso-rotina',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-spa-loccitane-servicos',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/oceana-golf-vistoria-profissional-compra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/orla-copacabana-avenida-437-rotina-comprador',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-beco-garrafas-vida-noturna',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-chacrinha-verde-vida-bairro',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-fundos-verde-afastamento',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-palace-windsor-entorno-hoteleiro',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-pre-lancamento-prazo-uso-proprio',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-preco-metro-quadrado-referencia',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-reserva-mensal-parcelas-anuais',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-rooftop-peso-na-compra-studio',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-saldo-70-financiamento-chaves',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-santa-clara-33-comercio-bairro',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-segunda-residencia-versus-hotel',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-studio-38-40-metros-escolha',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-studio-investimento-premissas',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-studio-planta-compacta-orcamento',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/orla-copacabana-studio-versus-double-suite-tipologia',
    destination: '/artigos/quadra-copa-orla-copacabana-guia-completo',
    guide: 'Guia 4 — Quadra Copa / Copacabana 437',
  },
  {
    source: '/artigos/paradis-leblon-dois-tres-quartos-quarto-extra',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/paradis-leblon-fachada-preservada-edificio-novo-documentos',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/paradis-leblon-lounge-externo-varanda-receber',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/paradis-mozak-garden-apartamento-cobertura-leblon',
    destination: '/artigos/paradis-mozak-leblon-guia-completo',
    guide: 'Guia 7 — Paradís Mozak',
  },
  {
    source: '/artigos/parque-sustentavel-gavea-studio-ar-condicionado-infraestrutura',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-armario-malas-guarda-roupa',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-cama-fixa-sofa-cama-visitas',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-condominio-clube-ou-enxuto',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-contrato-locacao-regras-condominio',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-custo-mobiliario-operacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-entrega-mobiliado-checklist',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-locacao-ocupacao-custos-cenarios',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-morar-ou-alugar-planta',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-portaria-hospedes-acessos-operacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-sol-ventilacao-fachada',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/porto-maravilha-studio-vlt-trajeto-real',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/regiao-golf-compra-imovel-com-permuta',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/regiao-golf-confirmar-descricao-vagas-unidade',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/regiao-golf-imovel-rotina-acessibilidade',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/regiao-golf-revenda-matricula-debitos',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/regiao-golf-verificar-acustica-unidade',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/regiao-golf-vogue-square-escolher-residencia-barra',
    destination: '/artigos/golf-barra-epic-icon-oceana-atlantico-comparativo',
    guide: 'Guia 3 — Golf Barra',
  },
  {
    source: '/artigos/rio2-green-park-144-duas-salas-duas-suites',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/serena-studio-jardim-botanico-cozinha-cafes-refeicoes',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/serena-studio-jardim-botanico-entre-visitas-exterior',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/serena-studio-jardim-botanico-rotina-casal-turnos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/stay-360-leblon-bicicleta-eletrica-base-rio',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-360-leblon-estudo-rentabilidade-premissas-custos',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-360-leblon-maleiro-bagagem-segunda-residencia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-360-leblon-studio-filhos-puc-prazo-moradia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-360-leblon-studio-ou-garden-planta',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-360-leblon-wellness-descanso-studio',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-ludolf-801-802-cobertura-linear-estar-interno',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-ludolf-803-terraco-21-97-studio-linear',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-ludolf-806-rooftop-privativo-studio-duplex',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay-ludolf-studios-207-208-varanda-curva',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay360-retorno-praia-acesso-banhista-pranchario',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/stay360-studios-205-206-cozinha-estar',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-botafogo-flexibilidade-planta',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-botafogo-mudanca-por-etapas',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-botafogo-responsabilidades-condominio',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-centro-rio-acesso-edificio-horarios',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-centro-rio-documentos-edificios-convertidos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-centro-rio-personalizar-acabamentos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-avaliar-esquadrias-visita',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-comparar-plantas-medidas',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-comparar-propostas-condicoes',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-conforto-hospedes-estrangeiros',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-custo-deixar-pronto-antes-proposta',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-decidir-reformas-mudanca',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-documentacao-proposta',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-morar-parte-do-ano-alugar-restante',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-perguntas-convencao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-primeira-compra-renda-operacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-privacidade-entrada-dormir',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-copacabana-unidade-predio-antigo',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-flamengo-acessos-mobilidade-reduzida',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-flamengo-cama-fixa-sofa-cama',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-flamengo-cozinha-preparo-refeicoes',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-flamengo-documentos-unidade-reformada',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-flamengo-identificar-reparos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-avaliar-acustica-visita',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-comparar-configuracoes',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-historico-manutencao-edificio',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-orcamento-personalizacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-planejar-espaco-objetos',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-planta-fases-vida',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-uso-ocasional-gestao-ausencia',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-ipanema-verificar-instalacoes-consumo',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-leblon-analisar-despesas-condominiais',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-leblon-custo-mobiliar',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-leblon-escolha-tempo-permanencia',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-leblon-financiamento-ou-pagamento-a-vista',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-leblon-matricula-descricao-unidade',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-leblon-organizar-vistoria',
    destination: '/artigos/studio-leblon-botafogo-guia',
    guide: 'Guia 10 — Studios do Leblon e Botafogo',
  },
  {
    source: '/artigos/studio-niemeyer-360-morar-trabalhar-organizacao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-porto-maravilha-compra-coproprietarios',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-porto-maravilha-conferir-areas-limites',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-porto-maravilha-trabalho-manutencao',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-retrofit-gavea-99-avaliar-visita',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-sao-conrado-armarios-estadia-longa',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-sao-conrado-mesa-refeicao-trabalho',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/studio-soul-rio-cinco-de-julho-barata-ribeiro-rua-planta',
    destination: '/artigos/comprar-studio-rio-de-janeiro-guia',
    guide: 'Guia 5 — Studio no Rio (hub)',
  },
  {
    source: '/artigos/townhouse-arte-wave-cidade-arte-espacos-definidos',
    destination: '/artigos/cidade-arte-calper-guia-completo',
    guide: 'Guia 8 — Cidade Arte (+ Arte Wood/Wave)',
  },
  {
    source: '/artigos/visita-green-park-comparar-duas-plantas-compra',
    destination: '/artigos/green-park-barra-guia-completo',
    guide: 'Guia 1 — Green Park',
  },
  {
    source: '/artigos/visitar-endless-peninsula-comparar-duas-unidades',
    destination: '/artigos/endless-peninsula-guia-completo',
    guide: 'Guia 2 — Endless Península',
  },
];
