import { afterEach, describe, expect, it } from 'vitest';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  organizationJsonLd,
  projectJsonLd,
  serializeJsonLd,
  websiteJsonLd,
} from './structured-data';

const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

afterEach(() => {
  if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
  else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
});

describe('structured data', () => {
  it('não usa foto de empreendimento como logomarca da imobiliária', () => {
    expect(organizationJsonLd()).not.toHaveProperty('logo');
  });

  it('expõe sameAs só com perfis de URL confirmada', () => {
    const schema = organizationJsonLd();

    expect(schema.sameAs).toEqual([
      'https://www.instagram.com/imoveisdealtopadrao_rio',
      'https://www.tiktok.com/@imoveisdealtopadraorio',
      'https://www.youtube.com/@imoveisdealtopadraoriolanc1316',
    ]);
    expect(schema.sameAs.join(' ')).not.toMatch(/facebook|linkedin/i);
  });

  it('expõe telefone, razão social e endereço da imobiliária', () => {
    const schema = organizationJsonLd();

    expect(schema.legalName).toBe('Imóveis de Alto Padrão Investimentos Imobiliários Ltda');
    expect(schema.telephone).toBe('+55 21 96426-1042');
    expect(schema.address).toMatchObject({
      '@type': 'PostalAddress',
      addressLocality: 'Rio de Janeiro',
      addressRegion: 'RJ',
      postalCode: '22775-028',
      addressCountry: 'BR',
    });
  });

  it('gera WebSite com ação de busca', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://alpha.example.com';
    const schema = websiteJsonLd();

    expect(schema['@type']).toBe('WebSite');
    expect(schema.potentialAction.target).toContain('/buscar?q={search_term_string}');
  });

  it('aponta o autor do artigo para o Quem Somos', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://alpha.example.com';
    const schema = articleJsonLd({
      title: 'Guia de teste',
      slug: 'guia-de-teste',
      publishedAt: new Date('2026-12-10T00:00:00.000Z'),
      updatedAt: new Date('2026-12-10T00:00:00.000Z'),
    });

    expect(schema.author).toMatchObject({
      '@type': 'RealEstateAgent',
      name: 'Imóveis de Alto Padrão Rio',
      url: 'https://alpha.example.com/quem-somos',
    });
    expect(schema.publisher.url).toBe('https://alpha.example.com/');
  });

  it('gera breadcrumbs com URLs canônicas', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://alpha.example.com';
    const schema = breadcrumbJsonLd([
      { name: 'Início', path: '/' },
      { name: 'Vista Mar', path: '/empreendimentos/vista-mar' },
    ]);

    expect(schema.itemListElement[1]).toMatchObject({
      position: 2,
      item: 'https://alpha.example.com/empreendimentos/vista-mar',
    });
  });

  it('gera dados estruturados do empreendimento', () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://alpha.example.com';
    const schema = projectJsonLd({
      name: 'Vista Mar',
      slug: 'vista-mar',
      description: 'Residência próxima ao mar.',
      image: '/images/vista.jpg',
      neighborhood: 'Ipanema',
      status: 'Consultar',
      types: ['Apartamento'],
      highlights: ['Frente-mar'],
    });

    expect(schema['@type']).toBe('Residence');
    expect(schema.image).toBe('https://alpha.example.com/images/vista.jpg');
    expect(schema.address.addressNeighborhood).toBe('Ipanema');
  });

  it('não anuncia a página inicial como imagem quando o empreendimento não tem foto', () => {
    const schema = projectJsonLd({
      name: 'Vista Mar',
      slug: 'vista-mar',
      description: 'Residência próxima ao mar.',
      image: '',
      neighborhood: 'Ipanema',
      status: 'Consultar',
      types: ['Apartamento'],
      highlights: [],
    });

    expect(schema).not.toHaveProperty('image');
  });

  it('escapa tags HTML na serialização', () => {
    expect(serializeJsonLd({ value: '</script>' })).not.toContain('</script>');
  });
});
