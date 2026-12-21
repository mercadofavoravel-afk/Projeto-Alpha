import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import { createCampaignDraft, prepareCampaignPreview } from './actions';

export const dynamic = 'force-dynamic';

const statusLabels: Record<string, string> = {
  DRAFT: 'Rascunho',
  READY: 'Pronta para revisão',
  SENDING: 'Enviando',
  SENT: 'Enviada',
  PAUSED: 'Pausada',
  CANCELED: 'Cancelada',
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; criada?: string; previa?: string }>;
}) {
  await requirePermission('crm:manage');
  const q = await searchParams;

  const campaigns = await db.emailCampaign.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  const counts = await db.emailCampaignRecipient.groupBy({
    by: ['campaignId', 'status'],
    _count: { _all: true },
  });
  const countFor = (campaignId: string, status: string) =>
    counts.find((c) => c.campaignId === campaignId && c.status === status)?._count._all ?? 0;
  const suppressedTotal = await db.emailSuppression.count();

  return (
    <main>
      <div className="eyebrow">CRM · Campanhas</div>
      <h1>Disparador de e-mail</h1>
      <p>
        Monte a campanha, escolha quem recebe e veja a prévia com a lista exata de destinatários
        antes de qualquer envio. Quem pediu descadastro, devolveu e-mail ou reclamou fica de fora
        automaticamente — hoje são {suppressedTotal} e-mails na lista de supressão.
      </p>
      <p>
        <strong>Envio real desligado:</strong> por enquanto a ferramenta só cria o rascunho e
        prepara a prévia. O disparo só liga depois da homologação e da configuração do provedor de
        e-mail.
      </p>

      {q.erro && (
        <div className="notice">
          Confira o rascunho: nome, assunto, texto e o link de descadastro (escreva{' '}
          {'{{descadastro}}'} no texto) são obrigatórios.
        </div>
      )}
      {q.criada && (
        <div className="notice">
          Campanha criada como rascunho. Agora prepare a prévia para ver quem recebe.
        </div>
      )}
      {q.previa && (
        <div className="notice">
          Prévia preparada: a lista de destinatários foi recalculada e registrada.
        </div>
      )}

      <section className="admin-card">
        <h2>Campanhas</h2>
        {campaigns.length === 0 ? (
          <p>Nenhuma campanha ainda. Crie a primeira no formulário abaixo.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Assunto</th>
                  <th>Situação</th>
                  <th>Prontos</th>
                  <th>De fora</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((campaign) => (
                  <tr key={campaign.id}>
                    <td>{campaign.name}</td>
                    <td>{campaign.subject}</td>
                    <td>{statusLabels[campaign.status] ?? campaign.status}</td>
                    <td>{countFor(campaign.id, 'PENDING') + countFor(campaign.id, 'SENT')}</td>
                    <td>{countFor(campaign.id, 'SKIPPED')}</td>
                    <td>
                      {campaign.status === 'DRAFT' && (
                        <form action={prepareCampaignPreview}>
                          <input type="hidden" name="campaignId" value={campaign.id} />
                          <button className="btn">Preparar prévia</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-card">
        <h2>Nova campanha</h2>
        <form action={createCampaignDraft}>
          <label>
            Nome da campanha
            <input name="name" required maxLength={200} />
          </label>
          <label>
            Assunto do e-mail
            <input name="subject" required maxLength={300} />
          </label>
          <label>
            Texto do e-mail
            <textarea name="bodyText" required rows={10} maxLength={20000} />
          </label>
          <p>
            Use {'{{primeiro_nome}}'}, {'{{nome}}'} e {'{{bairro}}'} para personalizar, e{' '}
            {'{{descadastro}}'} onde entra o link para a pessoa sair da lista (obrigatório).
          </p>
          <fieldset>
            <legend>Quem recebe (segmento)</legend>
            <label>
              Bairro
              <input name="neighborhood" placeholder="Ex.: Barra da Tijuca" />
            </label>
            <label>
              Situação do lead
              <input name="status" placeholder="Ex.: NEW" />
            </label>
            <label>
              De onde veio
              <input name="channel" />
            </label>
            <label>
              Campanha de origem
              <input name="campaign" />
            </label>
            <label>
              Busca (nome, telefone ou e-mail)
              <input name="q" />
            </label>
          </fieldset>
          <button className="btn">Criar rascunho</button>
        </form>
      </section>
    </main>
  );
}
