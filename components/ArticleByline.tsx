import React from 'react';
import Link from 'next/link';

// Byline dos artigos. Daniel Sócrates (item 19 dos 20): todo artigo precisa
// de autor visível com bio — é um dos sinais de confiança do Google. O
// autor é a própria imobiliária (não há pessoa física como autora pública
// dos guias); a bio aponta para o Quem Somos, que é a página de autoridade
// da empresa.
export function ArticleByline() {
  return (
    <p className="article-byline">
      Por{' '}
      <Link href="/quem-somos">
        <strong>Imóveis de Alto Padrão Rio</strong>
      </Link>{' '}
      — curadoria de imóveis de alto padrão no Rio de Janeiro: Barra, Recreio e Zona Sul.
    </p>
  );
}
