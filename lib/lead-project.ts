/**
 * Resolve qual empreendimento um lead procura, a partir do que já está
 * gravado na ficha: o slug do artigo de origem, o nome do produto na origem
 * do formulário do site ("Site | formulário Captação IAP — <produto>") ou na
 * mensagem ("origem: <produto>"). Sem correspondência segura, retorna null —
 * a interface simplesmente não mostra o atalho de material.
 */

export type ProjectCandidate = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
};

export type LeadProjectHints = {
  articleSlug?: string | null;
  source?: string | null;
  message?: string | null;
};

export function normalizeProjectText(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/** Nomes de produto citados na origem/mensagem do lead, do mais específico ao menos. */
export function originProductNames(lead: LeadProjectHints): string[] {
  const names: string[] = [];

  const source = lead.source ?? '';
  const siteForm = source.match(/^Site \| formulário Captação IAP — (.+)$/);
  if (siteForm) names.push(siteForm[1].trim());

  const content = source.match(
    /^(?:Conteúdo|Orgânico) \| (?:conteúdo|artigo): (.+?)(?: \| região:|$)/,
  );
  if (content) names.push(content[1].trim());

  const message = lead.message ?? '';
  const originLine = message.match(/origem:\s*(.+)/i);
  if (originLine) names.push(originLine[1].trim());

  return [...new Set(names.filter(Boolean))];
}

export function projectForLead<T extends ProjectCandidate>(
  lead: LeadProjectHints,
  projects: T[],
): T | null {
  if (lead.articleSlug) {
    const bySlug = projects.find((project) => project.slug === lead.articleSlug);
    if (bySlug) return bySlug;
  }

  for (const rawName of originProductNames(lead)) {
    const wanted = normalizeProjectText(rawName);
    if (wanted.length < 3) continue;

    const exact = projects.find(
      (project) =>
        normalizeProjectText(project.name) === wanted ||
        (project.shortName ? normalizeProjectText(project.shortName) === wanted : false),
    );
    if (exact) return exact;

    const contained = projects.find((project) => {
      const name = normalizeProjectText(project.name);
      const short = project.shortName ? normalizeProjectText(project.shortName) : '';
      return (
        (name.length >= 3 && wanted.includes(name)) || (short.length >= 3 && wanted.includes(short))
      );
    });
    if (contained) return contained;
  }

  return null;
}
