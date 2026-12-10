import { buildCanonical } from './canonical';
import { siteConfig } from './site';

export type JsonLdValue = Record<string, unknown> | Record<string, unknown>[];

export function serializeJsonLd(value: JsonLdValue) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: buildCanonical('/'),
    telephone: siteConfig.telephone,
    address: {
      '@type': 'PostalAddress',
      ...siteConfig.address,
    },
    areaServed: {
      '@type': 'City',
      name: 'Rio de Janeiro',
    },
    sameAs: [...siteConfig.sameAs],
  };
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.name,
    alternateName: siteConfig.shortName,
    url: buildCanonical('/'),
    potentialAction: {
      '@type': 'SearchAction',
      target: `${buildCanonical('/buscar')}?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: buildCanonical(item.path),
    })),
  };
}

type ProjectSchemaInput = {
  name: string;
  slug: string;
  description: string;
  image: string;
  neighborhood: string;
  status: string;
  types: string[];
  highlights: string[];
};

export function projectJsonLd(project: ProjectSchemaInput) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Residence',
    name: project.name,
    url: buildCanonical(`/empreendimentos/${project.slug}`),
    description: project.description,
    ...(project.image
      ? {
          image: /^https?:\/\//.test(project.image) ? project.image : buildCanonical(project.image),
        }
      : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Rio de Janeiro',
      addressRegion: 'RJ',
      addressCountry: 'BR',
      addressNeighborhood: project.neighborhood,
    },
    amenityFeature: project.highlights.map((highlight) => ({
      '@type': 'LocationFeatureSpecification',
      name: highlight,
      value: true,
    })),
    additionalType: project.types,
    additionalProperty: {
      '@type': 'PropertyValue',
      name: 'Disponibilidade',
      value: project.status,
    },
  };
}

type ArticleSchemaInput = {
  title: string;
  slug: string;
  description?: string | null;
  excerpt?: string | null;
  heroImage?: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
};

export function articleJsonLd(article: ArticleSchemaInput) {
  const image = article.heroImage
    ? /^https?:\/\//.test(article.heroImage)
      ? article.heroImage
      : buildCanonical(article.heroImage)
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description || article.excerpt || undefined,
    ...(image ? { image } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt.toISOString() } : {}),
    dateModified: article.updatedAt.toISOString(),
    author: {
      '@type': 'RealEstateAgent',
      name: siteConfig.name,
      url: buildCanonical('/quem-somos'),
    },
    publisher: {
      '@type': 'RealEstateAgent',
      name: siteConfig.name,
      url: buildCanonical('/'),
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': buildCanonical(`/artigos/${article.slug}`),
    },
  };
}

export type FaqItem = {
  question: string;
  answer: string;
};

// Suporte a FAQPage pronto para uso quando o modelo de artigo passar a ter
// perguntas e respostas. Hoje o modelo Article não tem campo de FAQ, então
// nenhum FAQPage é emitido — nenhuma pergunta é inventada.
export function faqJsonLd(faqs: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
