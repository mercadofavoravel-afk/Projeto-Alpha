import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  WHATSAPP_MODE_INFO,
  officialProviderConfigured,
  renderWhatsappMessage,
} from '@/lib/whatsapp-campaign';

import { createWhatsappCampaignDraft, prepareWhatsappCampaignQueue } from './actions';

export const dynamic = 'force-dynamic';

const statusLabels: Record<string, string> = {
  DRAFT: 'Rascunho',
  READY: 'Pronta',
  SENDING: 'Enviando',
  SENT: 'Enviada',
  PAUSED: 'Pausada',
  CANCELED: 'Cancelada',
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; criada?: string; fila?: string }>;
}) {
  await requirePermission('crm:manage');
  const q = await searchParams;

  const campaigns = await db.whatsappCampaign.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  const counts = await db.whatsappCampaignItem.groupBy({
    by: ['campaignId', 'status'],
    _count: { _all: true },
  });
  const countFor = (campaignId: string, status: string) =>
    counts.find((c) => c.campaignId === campaignId && c.status === status)?._count._all ?? 0;
  const optOutTotal = await db.whatsappOptOut.count();
  const officialReady = officialProviderConfigured(process.env);
  const previewExample = campaigns[0]
    ? renderWhatsappMessage(campaigns[0].message, { name: 'Maria Silva', neighborhood: 'Barra' })
    : null;

  return (
    <main>
      <div className="eyebrow">CRM · Prospecção</div>
      <h1>Disparador de WhatsApp</h1>
      <p>
        Monte a campanha, confira a prévia e prepare a fila: quem entra e quem ficou de fora fica
        registrado, com o motivo. Quem pediu para parar entra na lista de “não mandar mais” e nunca
        mais recebe: hoje são {optOutTotal} telefones bloqueados.
      </p>
      <p>
        <strong>Envio real desligado:</strong> esta ferramenta ainda não manda mensagem para
        ninguém. O envio só liga depois da homologação, com o provedor configurado e o número da
        campanha conferido — nenhum número é trocado nem alternado por aqui.
      </p>
      {WHATSAPP_MODE_INFO.map((m) => (
        <p key={m.id}>
          <strong>{m.label}:</strong> {m.riskText}
          {m.id === 'official' &&
            (officialReady
              ? ' As credenciais da API oficial estão configuradas.'
              : ' As credenciais da API oficial ainda não estão configuradas — o espaço para plugar está pronto.')}
        </p>
      ))}
      <p>
        Horário para iniciar conversa: segunda a sábado, 9h–19h. Nunca domingo. No modo sem API
        oficial, teto de 100 mensagens por dia e pelo menos 30 segundos entre cada envio.
      </p>

      {q.erro && (
        <div className="notice">
          Confira o rascunho: nome, modo, mensagem com {'{{primeiro_nome}}'}, teto e espaçamento
          dentro do modo escolhido — e, no modo sem API oficial, o aceite do risco é obrigatório.
        </div>
      )}
      {q.criada && (
        <div className="notice">Campanha criada como rascunho. Agora prepare a fila.</div>
      )}
      {q.fila && (
        <div className="notice">
          Fila preparada: quem entra e quem ficou de fora foi registrado.
        </div>
      )}
      {previewExample && (
        <section className="admin-card">
          <h2>Prévia (campanha mais recente, exemplo)</h2>
          <p>{previewExample}</p>
        </section>
      )}

      <section className="admin-card">
        <h2>Campanhas de WhatsApp</h2>
        {campaigns.length === 0 ? (
          <p>Nenhuma campanha ainda. Crie a primeira no formulário abaixo.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Modo</th>
                  <th>Situação</th>
                  <th>Na fila</th>
                  <th>De fora</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td>{c.name}</td>
                    <td>{WHATSAPP_MODE_INFO.find((m) => m.id === c.mode)?.label ?? c.mode}</td>
                    <td>{statusLabels[c.status] ?? c.status}</td>
                    <td>{countFor(c.id, 'PENDING')}</td>
                    <td>{countFor(c.id, 'SKIPPED')}</td>
                    <td>
                      {c.status === 'DRAFT' && (
                        <form action={prepareWhatsappCampaignQueue}>
                          <input type="hidden" name="campaignId" value={c.id} />
                          <button type="submit">Preparar fila</button>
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
        <h2>Nova campanha (rascunho)</h2>
        <form action={createWhatsappCampaignDraft}>
          <label>
            Nome da campanha <input name="name" required maxLength={200} />
          </label>{' '}
          <label>
            Modo{' '}
            <select name="mode" required>
              {WHATSAPP_MODE_INFO.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>{' '}
          <label>
            Teto diário <input name="dailyCap" type="number" min={1} defaultValue={50} />
          </label>{' '}
          <label>
            Espaçamento entre envios (segundos){' '}
            <input name="spacingSeconds" type="number" min={0} max={3600} defaultValue={30} />
          </label>{' '}
          <label>
            Foto/vídeo (URL https, opcional) <input name="mediaUrl" maxLength={1000} />
          </label>
          <label>
            Mensagem (use {'{{primeiro_nome}}'}, {'{{nome}}'} e {'{{bairro}}'}; com mídia, vira a
            legenda)
            <textarea name="message" required rows={6} cols={80} />
          </label>
          <label>
            <input type="checkbox" name="riskAccepted" /> Li o aviso de risco do modo sem API
            oficial e aceito: o risco de banimento do número é maior e o disparo deve ser aos
            poucos. (Obrigatório nesse modo.)
          </label>
          <fieldset>
            <legend>Segmento (mesmos filtros da lista de leads)</legend>
            <label>
              Bairro <input name="neighborhood" />
            </label>{' '}
            <label>
              Situação <input name="status" />
            </label>{' '}
            <label>
              De onde veio <input name="channel" />
            </label>{' '}
            <label>
              Campanha <input name="campaign" />
            </label>{' '}
            <label>
              Busca <input name="q" />
            </label>
          </fieldset>
          <button type="submit">Criar rascunho</button>
          <p>
            Criar o rascunho não envia nada. Um cliente, um número: a campanha usa sempre o número
            conferido dela, nunca outro.
          </p>
        </form>
      </section>
    </main>
  );
}
