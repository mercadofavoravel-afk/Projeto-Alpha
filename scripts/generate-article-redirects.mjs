// Gera lib/article-redirects.ts a partir de data/article-redirects.csv
// (mapa de redirects 301 da Onda 1 de consolidação dos artigos — plano em
// ~/workspace/prospeccao/plano-consolidacao-artigos-20261208.md, Apêndice A).
//
// Uso: node scripts/generate-article-redirects.mjs
// O arquivo gerado é commitado; rode o script sempre que o CSV mudar e
// confira o diff antes de commitar. Linhas com status "a-decidir" entram
// no mapa com o destino do Apêndice A e são listadas no stdout para
// revisão antes do merge — ver o CSV (coluna observacao).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const csvPath = join(root, 'data', 'article-redirects.csv');
const outPath = join(root, 'lib', 'article-redirects.ts');

function parseCsv(text) {
  const rows = [];
  let field = '';
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      rows.push(row);
      row = [];
    } else if (ch !== '\r') {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

const rows = parseCsv(readFileSync(csvPath, 'utf8'));
const header = rows[0];
const idx = Object.fromEntries(header.map((name, i) => [name, i]));
const entries = [];
const pending = [];
const seen = new Set();

for (const row of rows.slice(1)) {
  if (row.length < 3 || !row[idx.slug_antigo]) continue;
  // O CSV guarda os paths completos (/alpha/artigos/...); o mapa guarda os
  // paths sem o basePath /alpha, que o Next.js adiciona sozinho.
  const stripBasePath = (p) => p.trim().replace(/^\/alpha(?=\/)/, '');
  const source = stripBasePath(row[idx.slug_antigo]);
  const destination = stripBasePath(row[idx.url_destino]);
  const guide = row[idx.guia].trim();
  const status = (row[idx.status] || 'ativo').trim();
  if (seen.has(source)) throw new Error(`slug duplicado no CSV: ${source}`);
  seen.add(source);
  entries.push({ source, destination, guide, status });
  if (status === 'a-decidir') pending.push({ source, destination, guide });
}

entries.sort((a, b) => a.source.localeCompare(b.source));

const lines = [
  '// GERADO por scripts/generate-article-redirects.mjs a partir de',
  '// data/article-redirects.csv — NÃO editar à mão.',
  '//',
  '// Redirects 301 da Onda 1 de consolidação dos artigos (Apêndice A do plano',
  '// de consolidação de 08/dez/2026): cada micro-artigo antigo aponta para o',
  '// guia forte que o absorveu. Os guias ainda não existem como artigos',
  '// publicados — estes redirects só devem ir ao ar junto com a publicação',
  '// de cada guia (ver plano, §4, regra de ouro).',
  '//',
  '// Como o site usa basePath /alpha em produção, os paths aqui NÃO incluem',
  '// o prefixo /alpha: o Next.js o adiciona automaticamente.',
  '//',
  `// Total: ${entries.length} redirects (${pending.length} marcados a-decidir no CSV).`,
  '',
  'export interface ArticleRedirect {',
  '  /** Caminho antigo, sem o basePath. Ex.: /artigos/green-park-... */',
  '  source: string;',
  '  /** Guia de destino, sem o basePath. Ex.: /artigos/green-park-barra-guia-completo */',
  '  destination: string;',
  '  /** Guia (para rastreabilidade ao plano). Ex.: Guia 1 — Green Park */',
  '  guide: string;',
  '}',
  '',
  'export const ARTICLE_REDIRECTS: readonly ArticleRedirect[] = [',
  ...entries.flatMap((e) => [
    '  {',
    `    source: '${e.source}',`,
    `    destination: '${e.destination}',`,
    `    guide: '${e.guide.replace(/'/g, "\\'")}',`,
    '  },',
  ]),
  '];',
  '',
];

writeFileSync(outPath, lines.join('\n'));
console.log(`OK: ${entries.length} redirects escritos em lib/article-redirects.ts`);
if (pending.length > 0) {
  console.log(
    `ATENÇÃO: ${pending.length} redirects marcados a-decidir no CSV (revisar antes do merge):`,
  );
  for (const p of pending) console.log(`  - ${p.source} -> ${p.destination} (${p.guide})`);
}
