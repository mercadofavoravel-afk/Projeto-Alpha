// Gera cloudflare/alpha-proxy/redirects-404.js a partir de
// data/mother-site-redirects.csv (mapa de 404 do site mãe, 10/dez/2026).
//
// Uso: node scripts/generate-mother-redirects.mjs
//
// Regras:
// - Linhas REVISAR são IGNORADAS (outro agente decide; nunca entram no
//   worker). O gerador lista quais foram puladas e falha se alguma linha
//   não tiver decisão reconhecida (301 com URL, 410 ou REVISAR).
// - 301: chave de lookup = pathname (+ query, quando a URL antiga tem
//   query — ex.: /buscar?q=Studios). Destino sempre absoluto, https, host
//   www (canônico).
// - 410 exato: pathname (+ query quando houver).
// - 410 com `/*` no fim (ex.: /wp-content/plugins/*): vira prefixo.
//   Exceção: a URL literal `/*` (lixo) vira 410 exato de pathname `/*` —
//   um prefixo `/` 410aria o site inteiro, por isso o caso é tratado à
//   parte e o gerador falha se algum outro prefixo tiver < 2 caracteres.
// - 410 com `*` no meio (ex.: /wp-*.php): vira a regra wp-*.php.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const csvPath = path.join(root, 'data', 'mother-site-redirects.csv');
const outPath = path.join(root, 'cloudflare', 'alpha-proxy', 'redirects-404.js');

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n') {
      row.push(field);
      field = '';
      rows.push(row);
      row = [];
    } else if (c === '\r') {
      // CRLF: ignora o \r, o \n fecha a linha.
    } else {
      field += c;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}

const rows = parseCsv(readFileSync(csvPath, 'utf8'));
const header = rows[0];
if (header[0] !== 'old_url' || header[1] !== 'new_url_or_action') {
  throw new Error(`Cabeçalho inesperado em ${csvPath}: ${header.join(',')}`);
}

const redirects301 = []; // [sourceKey, destination]
const goneExact = []; // sourceKey
const gonePrefixes = []; // prefixo (termina em /)
let goneWpPhp = false;
const revisar = [];
const seen = new Map(); // sourceKey -> ação, para detectar duplicata/conflito

function sourceKey(oldUrl) {
  const u = new URL(oldUrl);
  if (u.protocol !== 'https:' || u.hostname !== 'imoveisdealtopadraorio.com.br') {
    throw new Error(`Host/protocolo inesperado na URL antiga: ${oldUrl}`);
  }
  return `${u.pathname}${u.search}`;
}

for (const [oldUrl, action] of rows.slice(1)) {
  const value = (action ?? '').trim();
  if (value.startsWith('https://')) {
    const dest = new URL(value);
    if (dest.protocol !== 'https:' || dest.hostname !== 'www.imoveisdealtopadraorio.com.br') {
      throw new Error(`Destino fora do canônico www: ${value} (de ${oldUrl})`);
    }
    const key = sourceKey(oldUrl);
    if (seen.has(key)) throw new Error(`Duplicata/conflito na chave ${key}`);
    seen.set(key, '301');
    redirects301.push([key, value]);
  } else if (value.startsWith('410')) {
    const u = new URL(oldUrl);
    if (u.pathname.endsWith('/*')) {
      if (u.pathname === '/*') {
        // URL literal `/*` (lixo), não curinga: 410 exato do pathname.
        const key = '/*';
        if (seen.has(key)) throw new Error(`Duplicata/conflito na chave ${key}`);
        seen.set(key, '410');
        goneExact.push(key);
      } else {
        const prefix = u.pathname.slice(0, -1); // tira o `*`, mantém a `/`
        if (prefix.length < 2) throw new Error(`Prefixo 410 curto demais: ${oldUrl}`);
        gonePrefixes.push(prefix);
      }
    } else if (u.pathname.includes('*')) {
      if (u.pathname === '/wp-*.php') {
        goneWpPhp = true;
      } else {
        throw new Error(`Padrão 410 com * não suportado: ${oldUrl}`);
      }
    } else {
      const key = sourceKey(oldUrl);
      if (seen.has(key)) throw new Error(`Duplicata/conflito na chave ${key}`);
      seen.set(key, '410');
      goneExact.push(key);
    }
  } else if (value.startsWith('REVISAR')) {
    revisar.push(oldUrl);
  } else {
    throw new Error(`Ação sem decisão reconhecida: ${oldUrl} -> ${value}`);
  }
}

redirects301.sort((a, b) => (a[0] < b[0] ? -1 : 1));
goneExact.sort();
gonePrefixes.sort();

// Emite no estilo que o Prettier do repo já produziria (printWidth 100,
// aspas simples, trailingComma all): entrada curta vai numa linha só,
// entrada longa quebra como o Prettier quebraria. Valores aqui nunca
// contêm aspas, então o escape é só precaução.
const PRINT_WIDTH = 100;
function esc(value) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}
function pairLines([source, destination]) {
  const oneLine = `  ['${esc(source)}', '${esc(destination)}'],`;
  if (oneLine.length <= PRINT_WIDTH) return [oneLine];
  return ['  [', `    '${esc(source)}',`, `    '${esc(destination)}',`, '  ],'];
}
function stringLines(values) {
  return values.map((value) => `  '${esc(value)}',`);
}

const redirects301Js = redirects301.flatMap(pairLines).join('\n');
const goneExactJs = stringLines(goneExact).join('\n');
const gonePrefixesJs = stringLines(gonePrefixes).join('\n');
const revisarComment = revisar.map((u) => `//   - ${u}`).join('\n');
const totalLine = `// Total: ${redirects301.length} redirects 301, ${goneExact.length} 410 exatos, ${gonePrefixes.length} prefixos 410${goneWpPhp ? ', regra /wp-*.php' : ''}.`;
const generatedOn = new Date().toISOString().slice(0, 10);

const out = `// GERADO por scripts/generate-mother-redirects.mjs a partir de
// data/mother-site-redirects.csv — NÃO editar à mão.
//
// Redirects 301 e 410 do mapa de 404 do site mãe (10/dez/2026). As URLs
// antigas são do SITE MÃE (sem /alpha): o app Alpha (basePath /alpha) nunca
// as vê — quem as aplica é o Cloudflare Worker (cloudflare/alpha-proxy/).
// Precedência no worker: 301s do mapa, depois 410s, depois a regra genérica
// de 410 para órfãs de /artigos/, depois o 404 padrão da origem.
//
${totalLine}
// Excluídos (REVISAR, ${revisar.length} — outro agente decide, fora do worker):
${revisarComment}
// Gerado em ${generatedOn}.

/** [source, destination] — source é pathname, ou pathname+query. */
export const MOTHER_301S = [
${redirects301Js}
];

/** Pathnames (ou pathname+query) com 410 exato. */
export const MOTHER_410_EXACT = [
${goneExactJs}
];

/** Prefixos de path com 410 (ex.: /wp-content/plugins/). */
export const MOTHER_410_PREFIXES = [
${gonePrefixesJs}
];

/** Se true, qualquer /wp-*.php vira 410. */
export const MOTHER_410_WP_PHP = ${goneWpPhp};
`;

writeFileSync(outPath, out);
console.log(`301: ${redirects301.length}`);
console.log(`410 exatos: ${goneExact.length}`);
console.log(`410 prefixos: ${gonePrefixes.length} (${gonePrefixes.join(' ')})`);
console.log(`410 /wp-*.php: ${goneWpPhp}`);
console.log(`REVISAR pulados: ${revisar.length}`);
console.log(`Escrito em ${outPath}`);
