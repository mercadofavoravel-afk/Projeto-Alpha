import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import { leadStatuses, statusLabel } from '@/lib/lead-filters';
import {
  WHATSAPP_MODE_INFO,
  officialProviderConfigured,
  renderWhatsappMessage,
} from '@/lib/whatsapp-campaign';
import { FlowSteps } from '../FlowSteps';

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

const modePlain: Record<string, string> = {
  official:
    'Usa o número oficial aprovado pela Meta. É o jeito mais seguro, com limites maiores de envio.',
  unofficial:
    'Usa um número comum, sem aprovação da Meta. O risco de banimento é maior: teto de 100 por dia, 30 segundos entre envios e só para quem já tem relação com a empresa.',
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
    : renderWhatsappMessage(
        'Olá, {{primeiro_nome}}! Temos novidades em {{bairro}} que combinam com o seu perfil. Posso te mandar?',
        { name: 'Maria Silva', neighborhood: 'Barra' },
      );

  return (
    <main>
      <div className="eyebrow">CRM · Campanhas</div>
      <h1>Campanhas de WhatsApp</h1>
      <p>
        Envie uma mensagem para um grupo de leads em quatro passos simples. Quem pediu para não
        receber nunca entra na fila — hoje são {optOutTotal} telefones bloqueados.
      </p>
      <p>
        <strong>Envio real desligado:</strong> por enquanto a ferramenta só monta a campanha e
        prepara a fila. Nada é enviado a ninguém até a homologação.
      </p>

      <FlowSteps
        steps={[
          'Escolha quem recebe',
          'Escreva a mensagem',
          'Veja a prévia',
          'Prepare a fila e confira',
        ]}
      />

      {q.erro && (
        <div className="notice">
          Confira o rascunho: nome, modo, mensagem com {'{{primeiro_nome}}'}, teto e espaçamento
          dentro do modo escolhido — e, no modo sem API oficial, o aceite do risco é obrigatório.
        </div>
      )}
      {q.criada && (
        <div className="notice">Campanha criada como rascunho. Agora prepare a fila (passo 4).</div>
      )}
      {q.fila && (
        <div className="notice">
          Fila preparada: quem entra e quem ficou de fora foi registrado.
        </div>
      )}

      <section className="admin-card">
        <h2>De onde sai a mensagem (modo de envio)</h2>
        <div className="mode-grid">
          {WHATSAPP_MODE_INFO.map((m) => (
            <div className="mode-card" key={m.id}>
              <strong>{m.label}</strong>
              <p>{modePlain[m.id] ?? m.riskText}</p>
              {m.id === 'official' && (
                <p>
                  {officialReady
                    ? 'As credenciais da API oficial já estão configuradas.'
                    : 'As credenciais da API oficial ainda não foram configuradas — o espaço para ligar está pronto.'}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <h2>Nova campanha</h2>
        <form action={createWhatsappCampaignDraft}>
          <fieldset>
            <legend>Passo 1 — Quem recebe</legend>
            <label>
              Bairro <input name="neighborhood" placeholder="Ex.: Barra da Tijuca" />
            </label>{' '}
            <label>
              Estágio do lead{' '}
              <select name="status" defaultValue="">
                <option value="">Todos os estágios</option>
                {leadStatuses.map((item) => (
                  <option key={item} value={item}>
                    {statusLabel(item)}
                  </option>
                ))}
              </select>
            </label>{' '}
            <label>
              De onde veio{' '}
              <select name="channel" defaultValue="">
                <option value="">Todas as origens</option>
                <option value="organic">Busca orgânica</option>
                <option value="campaign">Anúncio ou campanha</option>
                <option value="direct">Direto ou não identificado</option>
              </select>
            </label>{' '}
            <label>
              Campanha de origem <input name="campaign" />
            </label>{' '}
            <label>
              Busca (nome, telefone ou e-mail) <input name="q" />
            </label>
            <p>Deixe tudo em branco para falar com a base inteira que pode receber.</p>
          </fieldset>

          <fieldset>
            <legend>Passo 2 — A mensagem</legend>
            <label>
              Nome da campanha (só para você identificar){' '}
              <input name="name" required maxLength={200} />
            </label>{' '}
            <label>
              Modo de envio{' '}
              <select name="mode" required>
                {WHATSAPP_MODE_INFO.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mensagem (use {'{{primeiro_nome}}'}, {'{{nome}}'} e {'{{bairro}}'} para personalizar)
              <textarea name="message" required rows={6} cols={80} />
            </label>
            <label>
              Foto ou vídeo (link https, opcional — com mídia, a mensagem vira a legenda){' '}
              <input name="mediaUrl" maxLength={1000} />
            </label>{' '}
            <label>
              Máximo de mensagens por dia{' '}
              <input name="dailyCap" type="number" min={1} defaultValue={50} />
            </label>{' '}
            <label>
              Espera entre uma mensagem e outra (segundos){' '}
              <input name="spacingSeconds" type="number" min={0} max={3600} defaultValue={30} />
            </label>
            <label>
              <input type="checkbox" name="riskAccepted" /> No modo sem API oficial, li e aceito o
              risco: o número pode ser banido, por isso o disparo é aos poucos. (Obrigatório nesse
              modo.)
            </label>
            <p>
              Horário para iniciar conversa: segunda a sábado, das 9h às 19h — nunca domingo. Um
              cliente, um número: a campanha usa sempre o número dela, nunca outro.
            </p>
          </fieldset>

          <button type="submit" className="btn">
            Criar rascunho
          </button>
          <p>Criar o rascunho não envia nada. Depois é só preparar a fila no passo 4.</p>
        </form>
      </section>

      <section className="admin-card">
        <h2>Passo 3 — Prévia da mensagem</h2>
        <p>É assim que a mensagem chega para o cliente (exemplo com uma cliente fictícia):</p>
        <p className="mode-card">{previewExample}</p>
        {campaigns[0] && <p>Prévia da campanha mais recente: {campaigns[0].name}.</p>}
      </section>

      <section className="admin-card">
        <h2>Passo 4 — Suas campanhas e a fila</h2>
        {campaigns.length === 0 ? (
          <p>Nenhuma campanha ainda. Crie a primeira no formulário acima.</p>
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
                          <button type="submit" className="btn">
                            Preparar fila
                          </button>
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
    </main>
  );
}
