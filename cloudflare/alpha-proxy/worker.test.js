import { afterEach, describe, expect, it, vi } from 'vitest';
import worker from './worker.js';

const ENV = { ALPHA_ORIGIN: 'https://alpha.vercel.app' };

function mockFetch(status, body = '') {
  const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('Alpha path proxy', () => {
  it.each(['/alpha', '/alpha/empreendimentos', '/alpha?utm_source=site'])(
    'sends %s to the Alpha origin',
    async (path) => {
      const fetchMock = mockFetch(200, 'alpha');

      await worker.fetch(new Request(`https://imoveisdealtopadraorio.com.br${path}`), ENV);

      expect(fetchMock).toHaveBeenCalledOnce();
      expect(fetchMock.mock.calls[0][0].url).toBe(`https://alpha.vercel.app${path}`);
    },
  );

  it.each(['/alphabet', '/alpha-extra', '/'])('leaves %s at the site origin', async (path) => {
    const fetchMock = mockFetch(200, 'wordpress');
    const request = new Request(`https://imoveisdealtopadraorio.com.br${path}`);

    await worker.fetch(request, ENV);

    expect(fetchMock).toHaveBeenCalledWith(request);
  });
});

describe('Mother-site 404 map — 301', () => {
  it.each([
    // [old path, destination]
    [
      '/artigos/green-park-barra-planta-tipo-ou-garden',
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/green-park-barra-guia-completo',
    ],
    [
      '/artigos/kronos-spa-saunas-ducha-massagem-recuperacao',
      'https://www.imoveisdealtopadraorio.com.br/kronos-by-sigma/',
    ],
    ['/artigos', 'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/'],
    ['/empreendimentos', 'https://www.imoveisdealtopadraorio.com.br/'],
    ['/buscar', 'https://www.imoveisdealtopadraorio.com.br/'],
    [
      '/buscar?q=Studios',
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/comprar-studio-rio-de-janeiro-guia',
    ],
  ])('redirects %s to %s', async (path, destination) => {
    const fetchMock = mockFetch(404);

    const response = await worker.fetch(
      new Request(`https://imoveisdealtopadraorio.com.br${path}`),
      ENV,
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(destination);
    // 301 do mapa não bate na origem.
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('matches both the bare and the www host', async () => {
    mockFetch(404);

    for (const host of ['imoveisdealtopadraorio.com.br', 'www.imoveisdealtopadraorio.com.br']) {
      const response = await worker.fetch(
        new Request(`https://${host}/artigos/green-park-barra-planta-tipo-ou-garden`),
        ENV,
      );
      expect(response.status).toBe(301);
      expect(response.headers.get('location')).toBe(
        'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/green-park-barra-guia-completo',
      );
    }
  });

  it('preserves an unrelated query string on the 301', async () => {
    mockFetch(404);

    const response = await worker.fetch(
      new Request(
        'https://imoveisdealtopadraorio.com.br/artigos/green-park-barra-planta-tipo-ou-garden?utm_source=teste',
      ),
      ENV,
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/green-park-barra-guia-completo?utm_source=teste',
    );
  });

  it('tolerates a trailing slash on the old URL', async () => {
    mockFetch(404);

    const response = await worker.fetch(
      new Request('https://imoveisdealtopadraorio.com.br/artigos/'),
      ENV,
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/',
    );
  });
});

describe('Mother-site 404 map — 410', () => {
  it.each([
    '/artigos/botafogo-apartamento-perto-metro-rua-e-rotina',
    '/artigos/regiao-zico-compare-imoveis-reorganizar-ambientes',
    '/buscar?q=Coberturas',
    '/buscar?q=Prontos',
    '/wp-content/plugins/akismet/akismet.php',
    '/wp-content/themes/astra/functions.php',
    '/wp-content/uploads/2024/01/foto.jpg',
    '/wp-admin/edit.php',
    '/wp-login.php',
    '/wp-config.php',
    '/&',
    '/$',
    '/*',
    '/como-instalar-camera-de-seguranca-residencial-passo-a-passo-pdf',
  ])('returns 410 for %s', async (path) => {
    const fetchMock = mockFetch(404);

    const response = await worker.fetch(
      new Request(`https://imoveisdealtopadraorio.com.br${path}`),
      ENV,
    );

    expect(response.status).toBe(410);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('returns 410 for the Brizy media URL on the home query', async () => {
    mockFetch(404);

    const response = await worker.fetch(
      new Request(
        'https://imoveisdealtopadraorio.com.br/?brizy_media=wp-ad85ef3ddbf41fabb81ba84a6861500a.jpg&brizy_crop=iW%3D5000%26iH%3Dany',
      ),
      ENV,
    );

    expect(response.status).toBe(410);
  });
});

describe('Mother-site 404 map — the 14 resolved REVISAR cases', () => {
  it.each([
    // [old path, destination]
    [
      '/bairros/leblon',
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/studio-leblon-botafogo-guia',
    ],
    ['/bairros/ipanema-leblon', 'https://www.imoveisdealtopadraorio.com.br/'],
    [
      '/empreendimentos/bruma-mozak',
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/paradis-mozak-leblon-guia-completo',
    ],
    [
      '/artigos/bruma-leblon-um-apartamento-por-andar-privacidade',
      'https://www.imoveisdealtopadraorio.com.br/alpha/artigos/paradis-mozak-leblon-guia-completo',
    ],
  ])('redirects %s to %s', async (path, destination) => {
    const fetchMock = mockFetch(404);

    const response = await worker.fetch(
      new Request(`https://imoveisdealtopadraorio.com.br${path}`),
      ENV,
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe(destination);
    // 301 do mapa não bate na origem.
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    '/artigos/apartamento-abm-verificar-ruidos-unidade',
    '/artigos/apartamento-abm-rotina-turnos',
    '/artigos/apartamento-abm-familia-recebe-cuidadores',
    '/artigos/comprar-apartamento-abm-custo-mensal',
    '/artigos/lucio-costa-abm-apartamentos-percurso-chegada',
    '/artigos/lucio-costa-abm-compra-coproprietarios',
    '/artigos/lucio-costa-regiao-abm-apartamento-percurso-diario',
    '/buscar?q=Mozak',
    '/buscar?q=Investimento',
    '/rua-visconde-de-piraja-142-ipanema-rio-de-janeiro-rj',
  ])('returns 410 for %s', async (path) => {
    const fetchMock = mockFetch(404);

    const response = await worker.fetch(
      new Request(`https://imoveisdealtopadraorio.com.br${path}`),
      ENV,
    );

    expect(response.status).toBe(410);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('still passes /buscar/?q=Mozak through (trailing-slash query variant is not in the map)', async () => {
    const fetchMock = mockFetch(200, 'wordpress');
    const request = new Request('https://imoveisdealtopadraorio.com.br/buscar/?q=Mozak');

    const response = await worker.fetch(request, ENV);

    expect(fetchMock).toHaveBeenCalledWith(request);
    expect(response.status).toBe(200);
  });
});

describe('Generic 410 rule for orphan /artigos/', () => {
  it('converts an origin 404 under /artigos/ to 410', async () => {
    const fetchMock = mockFetch(404);

    const response = await worker.fetch(
      new Request('https://imoveisdealtopadraorio.com.br/artigos/um-slug-novo-qualquer'),
      ENV,
    );

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(response.status).toBe(410);
  });

  it('keeps an origin 200 under /artigos/ as 200', async () => {
    mockFetch(200, 'artigo vivo');

    const response = await worker.fetch(
      new Request('https://imoveisdealtopadraorio.com.br/artigos/um-artigo-ainda-vivo'),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(await response.text()).toBe('artigo vivo');
  });

  it('keeps an origin 404 outside /artigos/ as 404', async () => {
    mockFetch(404);

    const response = await worker.fetch(
      new Request('https://imoveisdealtopadraorio.com.br/empreendimentos/um-produto-qualquer'),
      ENV,
    );

    expect(response.status).toBe(404);
  });
});
