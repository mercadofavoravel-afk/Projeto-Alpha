import Link from 'next/link';

import { readUnsubscribeToken } from '@/lib/email-unsubscribe';
import { unsubscribeAction } from './actions';

export const dynamic = 'force-dynamic';

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; feito?: string; erro?: string }>;
}) {
  const q = await searchParams;
  const secret = process.env.EMAIL_UNSUBSCRIBE_SECRET ?? '';
  const email = q.token ? readUnsubscribeToken(q.token, secret) : null;

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="eyebrow">E-mails</div>
        <h1>Descadastrar e-mail</h1>
        {q.feito ? (
          <>
            <p>Pronto. Você não recebe mais campanhas de e-mail da Imóveis de Alto Padrão Rio.</p>
            <p>
              <Link href="/">Voltar ao site</Link>
            </p>
          </>
        ) : q.erro || !email ? (
          <p>
            Este link de descadastro não é válido. Se o problema continuar, responda a um dos nossos
            e-mails pedindo a remoção.
          </p>
        ) : (
          <>
            <p>
              Confirme o descadastro de <strong>{email}</strong>. Você deixa de receber as
              campanhas, mas continua recebendo respostas diretas das conversas que já tem com a
              gente.
            </p>
            <form action={unsubscribeAction}>
              <input type="hidden" name="token" value={q.token ?? ''} />
              <button className="btn">Confirmar descadastro</button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
