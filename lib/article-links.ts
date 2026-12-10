import { isPublicSiteUrl } from './public-destination';

export type ArticleSegment = { text: string; href?: string; strong?: boolean };
export type ArticleBlock = {
  kind: 'paragraph' | 'heading' | 'subheading' | 'list' | 'ordered-list';
  lines: string[];
};

export function articleContentBlocks(content: string): ArticleBlock[] {
  return content
    .split(/\n\s*\n/u)
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap((part): ArticleBlock[] => {
      const lines = part.split(/\n/u).map((line) => line.trim());
      if (lines.every((line) => /^-\s+/u.test(line))) {
        return [{ kind: 'list', lines: lines.map((line) => line.replace(/^-\s+/u, '')) }];
      }
      if (lines.every((line) => /^\d+\.\s+/u.test(line))) {
        return [
          { kind: 'ordered-list', lines: lines.map((line) => line.replace(/^\d+\.\s+/u, '')) },
        ];
      }
      const match = part.match(/^(#{2,3})\s+([^\n]+)$/u);
      if (match) {
        return [{ kind: match[1] === '##' ? 'heading' : 'subheading', lines: [match[2]] }];
      }
      return [{ kind: 'paragraph', lines: [lines.join(' ')] }];
    });
}

export type ArticleFaq = { question: string; answer: string };

const FAQ_HEADING = /^##\s+Perguntas frequentes\s*$/u;
const FAQ_QUESTION = /^\*\*\s*(.+?\?)\s*\*\*$/u;

// Extrai as perguntas da seção "## Perguntas frequentes" do conteúdo do
// artigo. O formato editorial é "**Pergunta?**" numa linha e a resposta nas
// linhas seguintes do mesmo bloco. Só o que já está escrito no guia vira
// FAQPage — nenhuma pergunta ou resposta é inventada. A resposta sai como
// texto puro (sem marcadores de negrito ou links), que é o formato que o
// Google espera no rich result de FAQ.
export function extractArticleFaqs(content: string): ArticleFaq[] {
  const lines = content.split(/\n/u);
  const start = lines.findIndex((line) => FAQ_HEADING.test(line.trim()));
  if (start === -1) return [];

  const section: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (/^##\s+/u.test(line.trim())) break;
    section.push(line);
  }

  const faqs: ArticleFaq[] = [];
  for (const part of section.join('\n').split(/\n\s*\n/u)) {
    const blockLines = part
      .split(/\n/u)
      .map((line) => line.trim())
      .filter(Boolean);
    if (blockLines.length < 2) continue;

    const questionMatch = blockLines[0].match(FAQ_QUESTION);
    if (!questionMatch) continue;

    const answer = blockLines
      .slice(1)
      .join(' ')
      .replace(/\*\*/gu, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/gu, '$1')
      .replace(/\s+/gu, ' ')
      .trim();
    if (!answer) continue;

    faqs.push({ question: questionMatch[1].trim(), answer });
  }

  return faqs;
}

// Articles are saved as plain text. Convert links to the official site into
// anchors without interpreting user-supplied HTML or linking to other domains.
export function articleContentSegments(paragraph: string): ArticleSegment[] {
  const segments: ArticleSegment[] = [];
  const urls = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"')\]]+)/giu;
  let cursor = 0;

  for (const match of paragraph.matchAll(urls)) {
    const index = match.index ?? 0;
    if (index > cursor) segments.push({ text: paragraph.slice(cursor, index) });

    const full = match[0];
    const markdownLabel = match[1];
    const href = (match[2] ?? match[3]).replace(/[.,;:!?]+$/u, '');
    const punctuation = markdownLabel ? '' : full.slice(href.length);

    if (isPublicSiteUrl(href)) {
      segments.push({ text: markdownLabel ?? href, href });
    } else {
      segments.push({ text: markdownLabel ? `${markdownLabel} (${href})` : href });
    }

    if (punctuation) segments.push({ text: punctuation });
    cursor = index + full.length;
  }

  if (cursor < paragraph.length) segments.push({ text: paragraph.slice(cursor) });
  return segments.flatMap((segment) => {
    if (segment.href || !segment.text.includes('**')) return [segment];
    const parts: ArticleSegment[] = [];
    let start = 0;
    for (const emphasis of segment.text.matchAll(/\*\*([^*\n]+)\*\*/gu)) {
      const index = emphasis.index ?? 0;
      if (index > start) parts.push({ text: segment.text.slice(start, index) });
      parts.push({ text: emphasis[1], strong: true });
      start = index + emphasis[0].length;
    }
    if (start < segment.text.length) parts.push({ text: segment.text.slice(start) });
    return parts.length ? parts : [segment];
  });
}
