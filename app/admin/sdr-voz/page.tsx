import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';
import { VOICE_AGENTS } from '@/lib/voice-sdr';

import { createVoiceCampaignDraft, prepareVoiceQueue } from './actions';

export const dynamic = 'force-dynamic';

const statusLabels: Record<string, string> = {
  DRAFT: 'Rascunho',
  READY: 'Pronta para teste',
  CALLING: 'Ligando',
  DONE: 'Concluída',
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

  const campaigns = await db.voiceCallCampaign.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  const counts = await db.voiceCallItem.groupBy({
    by: ['campaignId', 'status'],
    _count: { _all: true },
  });
  const countFor = (campaignId: string, status: string) =>
    counts.find((c) => c.campaignId === campaignId && c.status === status)?._count._all ?? 0;
  const optOutTotal = await db.voiceCallOptOut.count();
  const providerReady = Boolean(process.env.ELEVENLABS_API_KEY && process.env.VOICE_SIP_TRUNK);

  return (
    <main>
      <div className="eyebrow">CRM · Prospecção</div>
      <h1>SDR de voz — Ana Júlia e Emily</h1>
      <p>
        A SDR liga uma a uma para a base do CRM, apresenta o produto, qualifica e ranqueia o
        interesse. Quem fica quente entra no funil e o especialista humano assume — sem
        transferência ao vivo. Quem pede para parar entra na lista de “não ligar” e nunca mais é
        chamado: hoje são {optOutTotal} telefones bloqueados.
      </p>
      <p>
        <strong>Ligações desligadas:</strong>{' '}
        {providerReady
          ? 'o provedor de voz está configurado, mas a discagem só liga depois da homologação com o Waldir ouvindo um teste interno.'
          : 'falta configurar o provedor de voz (ElevenLabs + linha SIP) e a homologação com o Waldir ouvindo um teste interno. Por enquanto a ferramenta só cria a campanha e prepara a fila — nenhuma ligação é feita.'}
      </p>
      <p>
        Horário de ligação: segunda a sexta, 9h–18h; sábado, 9h–13h. Nunca domingo. Máximo de 3
        tentativas por número, em dias e horários alternados.
      </p>

      {q.erro && (
        <div className="notice">
          Confira o rascunho: nome, atendente, produto, roteiro com {'{{primeiro_nome}}'} e teto
          diário (1–200 por linha) são obrigatórios.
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

      <section className="admin-card">
        <h2>Campanhas de voz</h2>
        {campaigns.length === 0 ? (
          <p>Nenhuma campanha ainda. Crie a primeira no formulário abaixo.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Atendente</th>
                  <th>Produto</th>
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
                    <td>{VOICE_AGENTS.find((a) => a.id === c.agentId)?.name ?? c.agentId}</td>
                    <td>{c.product}</td>
                    <td>{statusLabels[c.status] ?? c.status}</td>
                    <td>{countFor(c.id, 'PENDING')}</td>
                    <td>{countFor(c.id, 'SKIPPED')}</td>
                    <td>
                      {c.status === 'DRAFT' && (
                        <form action={prepareVoiceQueue}>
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
        <form action={createVoiceCampaignDraft}>
          <label>
            Nome da campanha <input name="name" required maxLength={200} />
          </label>{' '}
          <label>
            Atendente{' '}
            <select name="agentId" required>
              {VOICE_AGENTS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} (final {a.lineSuffix})
                </option>
              ))}
            </select>
          </label>{' '}
          <label>
            Produto <input name="product" required maxLength={200} />
          </label>{' '}
          <label>
            Teto diário por linha{' '}
            <input name="dailyCapPerLine" type="number" min={1} max={200} defaultValue={40} />
          </label>
          <label>
            Roteiro (use {'{{primeiro_nome}}'}, {'{{nome}}'} e {'{{bairro}}'})
            <textarea name="script" required rows={8} cols={80} />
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
            Criar o rascunho não liga para ninguém. Preço e fluxo do roteiro precisam ser os da
            tabela oficial vigente do produto.
          </p>
        </form>
      </section>
    </main>
  );
}
