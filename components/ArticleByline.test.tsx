import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

import { ArticleByline } from './ArticleByline';

describe('ArticleByline', () => {
  it('mostra o autor com link para o Quem Somos', () => {
    const html = renderToStaticMarkup(<ArticleByline />);

    expect(html).toContain('Imóveis de Alto Padrão Rio');
    expect(html).toContain('href="/quem-somos"');
    expect(html).toContain('Barra, Recreio e Zona Sul');
  });
});
