import { db } from '@/lib/db';
import { requirePermission } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export default async function Page() {
  await requirePermission('analytics:read');

  const ps = await db.recommendationProfile.findMany({
    include: { results: { include: { project: true }, orderBy: { position: 'asc' }, take: 1 } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return (
    <>
      <div className="eyebrow">Resultados</div>
      <h1>Perfis de recomendação</h1>
      <p>
        Perfis que a busca guiada do site gerou para os visitantes, com o empreendimento mais
        recomendado para cada um. Serve de apoio à curadoria — não é garantia de resultado.
      </p>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Objetivo</th>
              <th>Bairros</th>
              <th>Top recomendado</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {ps.map((p) => (
              <tr key={p.id}>
                <td>{p.createdAt.toLocaleDateString('pt-BR')}</td>
                <td>{p.objective}</td>
                <td>{p.preferredBairros.join(', ') || 'Aberto'}</td>
                <td>{p.results[0]?.project.name || 'Sem resultado'}</td>
                <td>{p.results[0]?.score || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
