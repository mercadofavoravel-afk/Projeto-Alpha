import { describe, expect, it } from 'vitest';

import { articleContentBlocks, articleContentSegments, extractArticleFaqs } from './article-links';

describe('article links', () => {
  it('links only to the official site and keeps punctuation outside the anchor', () => {
    expect(
      articleContentSegments(
        'Veja https://www.imoveisdealtopadraorio.com.br/alpha/empreendimentos/vie-ipanema. Evite https://example.com/externo.',
      ),
    ).toEqual([
      { text: 'Veja ' },
      {
        text: 'https://www.imoveisdealtopadraorio.com.br/alpha/empreendimentos/vie-ipanema',
        href: 'https://www.imoveisdealtopadraorio.com.br/alpha/empreendimentos/vie-ipanema',
      },
      { text: '.' },
      { text: ' Evite ' },
      { text: 'https://example.com/externo' },
      { text: '.' },
    ]);
  });

  it('leaves regular paragraphs as plain text', () => {
    expect(articleContentSegments('Pesquisa e análise antes da compra.')).toEqual([
      { text: 'Pesquisa e análise antes da compra.' },
    ]);
  });

  it('renders editorial bold markers as emphasis without interpreting HTML', () => {
    expect(articleContentSegments('Custo: **preço anunciado + despesas**. <script>')).toEqual([
      { text: 'Custo: ' },
      { text: 'preço anunciado + despesas', strong: true },
      { text: '. <script>' },
    ]);
  });

  it('accepts an official WordPress link on the apex domain', () => {
    expect(
      articleContentSegments('Veja https://imoveisdealtopadraorio.com.br/green-park/'),
    ).toEqual([
      { text: 'Veja ' },
      {
        text: 'https://imoveisdealtopadraorio.com.br/green-park/',
        href: 'https://imoveisdealtopadraorio.com.br/green-park/',
      },
    ]);
  });

  it('renders editorial headings and lists as separate blocks', () => {
    expect(
      articleContentBlocks(
        '## Como comparar\n\n- Área privativa\n- Custos\n\n1. Confirme a planta\n2. Visite o local',
      ),
    ).toEqual([
      { kind: 'heading', lines: ['Como comparar'] },
      { kind: 'list', lines: ['Área privativa', 'Custos'] },
      { kind: 'ordered-list', lines: ['Confirme a planta', 'Visite o local'] },
    ]);
  });

  it('uses the label of an official Markdown link and does not link outside domains', () => {
    expect(
      articleContentSegments(
        'Veja [Kronos Barra](https://imoveisdealtopadraorio.com.br/alpha/empreendimentos/kronos-barra) e [fonte](https://example.com).',
      ),
    ).toEqual([
      { text: 'Veja ' },
      {
        text: 'Kronos Barra',
        href: 'https://imoveisdealtopadraorio.com.br/alpha/empreendimentos/kronos-barra',
      },
      { text: ' e ' },
      { text: 'fonte (https://example.com)' },
      { text: '.' },
    ]);
  });

  it('extrai as perguntas da seção de perguntas frequentes', () => {
    expect(
      extractArticleFaqs(
        '## Preço por tipologia\n\nA partir de R$ 1.242.800.\n\n## Perguntas frequentes\n\n**Quanto custa um 2 quartos?**\nA partir de R$ 1.242.800, unidade BL1-709.\n\n**Vale a pena visitar?**\nSim, agende a visita.\n\n## Agende sua visita\n\nFale com um especialista.',
      ),
    ).toEqual([
      {
        question: 'Quanto custa um 2 quartos?',
        answer: 'A partir de R$ 1.242.800, unidade BL1-709.',
      },
      { question: 'Vale a pena visitar?', answer: 'Sim, agende a visita.' },
    ]);
  });

  it('não inventa FAQ quando o artigo não tem a seção', () => {
    expect(extractArticleFaqs('## Preço\n\nA partir de R$ 1.242.800.')).toEqual([]);
  });

  it('ignora negrito sem interrogação e limpa a marcação da resposta', () => {
    expect(
      extractArticleFaqs(
        '## Perguntas frequentes\n\n**Nota importante**\nTexto sem pergunta.\n\n**O fluxo pode mudar?**\nSim, veja [a tabela](https://imoveisdealtopadraorio.com.br/green-park/) e o valor **R$ 1.242.800**.',
      ),
    ).toEqual([
      {
        question: 'O fluxo pode mudar?',
        answer: 'Sim, veja a tabela e o valor R$ 1.242.800.',
      },
    ]);
  });
});
