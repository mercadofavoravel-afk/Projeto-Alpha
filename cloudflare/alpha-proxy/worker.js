import {
  MOTHER_301S,
  MOTHER_410_EXACT,
  MOTHER_410_PREFIXES,
  MOTHER_410_WP_PHP,
} from './redirects-404.js';

const MOTHER_301 = new Map(MOTHER_301S);
const MOTHER_410 = new Set(MOTHER_410_EXACT);

function goneResponse() {
  return new Response('410 Gone\n', {
    status: 410,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

// Pathnames que têm entrada com query no mapa (ex.: /buscar, por causa de
// /buscar?q=Studios): neles a query decide — /buscar vai para a home, mas
// /buscar?q=Mozak NÃO pode cair na home (é 410 no mapa).
const QUERY_SENSITIVE_PATHS = new Set(
  [...MOTHER_301.keys(), ...MOTHER_410]
    .filter((key) => key.includes('?'))
    .map((key) => key.slice(0, key.indexOf('?'))),
);

// [pathname, mesma forma com a trailing slash trocada] — o mapa traz 10
// URLs com trailing slash (ex.: ...-pdf/) e o crawler pode pedir sem ela.
function pathVariants(pathname) {
  if (pathname === '/') return ['/'];
  const toggled = pathname.endsWith('/') ? pathname.slice(0, -1) : `${pathname}/`;
  return [pathname, toggled];
}

function isQuerySensitive(pathname) {
  return pathVariants(pathname).some((variant) => QUERY_SENSITIVE_PATHS.has(variant));
}

// Ação da tabela de redirects do site mãe para uma URL, ou null.
// Precedência: 301 do mapa, depois 410 do mapa.
// A chave de lookup é pathname+query e depois só pathname: as entradas com
// query (ex.: /buscar?q=Studios) só casam com a query exata; a query que
// fez parte do match é consumida, qualquer outra query (ex.: utm_*) é
// preservada no destino, como nos redirects do Next.js.
// O match é só por pathname — por isso casa tanto o host sem www quanto o
// www; o destino 301 já é o canônico https://www....
function motherSiteAction(url) {
  // 1) Match exato de pathname+query.
  const fullKey = `${url.pathname}${url.search}`;
  const fullDestination = MOTHER_301.get(fullKey);
  if (fullDestination) return { status: 301, destination: fullDestination };
  if (MOTHER_410.has(fullKey)) return { status: 410 };

  // 2) Match por pathname (com tolerância a trailing slash), exceto em
  // paths query-sensitive quando há query — ex.: /buscar?q=Mozak passa
  // direto, não vira 301 para a home.
  if (!url.search || !isQuerySensitive(url.pathname)) {
    for (const variant of pathVariants(url.pathname)) {
      const destination = MOTHER_301.get(variant);
      if (destination) {
        const target = new URL(destination);
        // Query que NÃO fez parte do match passa para o destino.
        if (url.search) target.search = url.search;
        return { status: 301, destination: target.toString() };
      }
      if (MOTHER_410.has(variant)) return { status: 410 };
    }
  }

  // 3) Prefixos 410 e /wp-*.php.
  for (const prefix of MOTHER_410_PREFIXES) {
    if (url.pathname.startsWith(prefix)) return { status: 410 };
  }
  if (MOTHER_410_WP_PHP && url.pathname.startsWith('/wp-') && url.pathname.endsWith('.php')) {
    return { status: 410 };
  }
  return null;
}

export default {
  async fetch(request, env) {
    const source = new URL(request.url);

    // 1) Redirects 301 / 410 do mapa de 404 do site mãe (10/dez/2026).
    // Essas URLs não têm /alpha, então o app Alpha (basePath /alpha) nunca
    // as vê: o worker é o único ponto que as alcança antes da origem
    // WordPress. Qualquer erro aqui cai para o comportamento normal —
    // a tabela de redirects nunca pode quebrar o site.
    try {
      const action = motherSiteAction(source);
      if (action?.status === 301) {
        return Response.redirect(action.destination, 301);
      }
      if (action?.status === 410) {
        return goneResponse();
      }
    } catch {
      // Segue para o proxy / passthrough abaixo.
    }

    // The route /alpha* also matches /alphabet. Let the site's origin handle it.
    if (source.pathname !== '/alpha' && !source.pathname.startsWith('/alpha/')) {
      // 2) Passthrough para a origem do site mãe. Regra genérica da nota
      // de implementação do mapa: órfãs de /artigos/ que a origem responde
      // 404 viram 410 (conteúdo removido de propósito). O que a origem
      // responde 200 continua 200 — a regra nunca mata conteúdo vivo.
      const originResponse = await fetch(request);
      if (originResponse.status === 404 && source.pathname.startsWith('/artigos/')) {
        return goneResponse();
      }
      return originResponse;
    }

    const origin = new URL(env.ALPHA_ORIGIN);
    const upstream = new URL(`${source.pathname}${source.search}`, origin);

    const headers = new Headers(request.headers);
    headers.set('x-forwarded-host', source.host);
    headers.set('x-forwarded-proto', source.protocol.replace(':', ''));

    return fetch(
      new Request(upstream, {
        method: request.method,
        headers,
        body: request.body,
        redirect: request.redirect,
      }),
    );
  },
};
