import { AI_PROVIDERS } from '@/lib/ai-providers';
import { requirePermission } from '@/lib/auth';
import { db } from '@/lib/db';

import { connectProvider, disconnectProvider } from './actions';

export const dynamic = 'force-dynamic';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; conectado?: string }>;
}) {
  const user = await requirePermission('crm:manage');
  const q = await searchParams;

  const connections = await db.aiProviderConnection.findMany({
    where: { userId: user.id },
    select: { provider: true, keyHint: true, model: true },
  });
  const connected = new Map(connections.map((c) => [c.provider, c]));
  const vaultReady = Boolean(process.env.AI_KEY_ENCRYPTION_SECRET);

  return (
    <main>
      <div className="eyebrow">CRM · Inteligência</div>
      <h1>IA: chaves e provedores</h1>
      <p>
        Conecte a <strong>sua</strong> inteligência artificial para ela ajudar com ideias de artigo,
        conteúdo e prospecção usando o conhecimento da sua empresa. A conta e o custo de cada IA são
        seus: o Alpha não fornece IA de graça nem usa a conta de outra pessoa. Conecte só o que você
        usa — o resto fica desligado.
      </p>
      {!vaultReady && (
        <p>
          <strong>Conexões pausadas:</strong> falta configurar o segredo do cofre de chaves no
          servidor (<code>AI_KEY_ENCRYPTION_SECRET</code>). Sem ele, nenhuma chave é aceita nem
          gravada.
        </p>
      )}
      {q.erro === 'chave' && <p>Chave recusada: confira o formato e tente de novo.</p>}
      {q.erro === 'cofre' && <p>Não foi possível guardar a chave: o cofre não está configurado.</p>}
      {q.conectado && <p>Provedor conectado com a sua chave.</p>}

      {AI_PROVIDERS.map((provider) => {
        const conn = connected.get(provider.id);
        return (
          <section key={provider.id}>
            <h2>{provider.name}</h2>
            <p>{provider.note}</p>
            {provider.kind === 'external_account' ? (
              <p>
                <strong>Conta externa, sem API:</strong> este provedor não entra por chave neste
                painel e nenhuma chamada automática é prometida por ele.
              </p>
            ) : conn ? (
              <form action={disconnectProvider}>
                <input type="hidden" name="provider" value={provider.id} />
                <p>
                  Conectado com a sua chave {conn.keyHint}
                  {conn.model ? ` · modelo ${conn.model}` : ''}
                </p>
                <button type="submit">Desconectar</button>
              </form>
            ) : (
              <form action={connectProvider}>
                <input type="hidden" name="provider" value={provider.id} />
                <p>{provider.keyHint}</p>
                <label>
                  Sua chave de API{' '}
                  <input name="apiKey" type="password" autoComplete="off" required />
                </label>{' '}
                <label>
                  Modelo (opcional) <input name="model" type="text" />
                </label>{' '}
                <button type="submit" disabled={!vaultReady}>
                  Conectar
                </button>
                <p>A chave é gravada cifrada e nunca aparece inteira de novo.</p>
              </form>
            )}
          </section>
        );
      })}

      <p>
        <strong>O que já funciona e o que depende de ativação:</strong> o cadastro da chave e a
        montagem das chamadas estão prontos no código. A primeira chamada real a cada provedor só
        acontece na homologação, com a sua chave e a sua conta — nenhum consumo é gerado por esta
        tela.
      </p>
    </main>
  );
}
