import Link from 'next/link';

import { requireRole } from '@/lib/auth';
import { RoulettePanel } from './RoulettePanel';

export default async function RoulettePage() {
  await requireRole(['ADMIN', 'DIRECTOR', 'MANAGER', 'CONSULTANT']);
  return (
    <>
      <header className="page-header">
        <div>
          <div className="eyebrow">CRM · Distribuição</div>
          <h1>Distribuição de leads</h1>
          <p>É aqui que os leads novos são repartidos entre os corretores, na ordem do plantão.</p>
        </div>
      </header>

      <section className="admin-card">
        <div className="eyebrow">Como funciona</div>
        <h2>A regra vigente, sem mistério</h2>
        <ul>
          <li>
            <strong>Quem recebe:</strong> os corretores que fizeram check-in no plantão da fila,
            respeitando os bairros da fila, a disponibilidade e o limite de leads de cada um.
          </li>
          <li>
            <strong>Qual é a ordem:</strong> no início de cada plantão a ordem é sorteada uma vez;
            quem entra depois vai para o fim da fila. Sair e voltar não perde a posição.
          </li>
          <li>
            <strong>Como pausar:</strong> em cada fila abaixo, toque em “Editar fila” e desmarque
            “Distribuir nesta fila” — os leads novos ficam aguardando até você religar.
          </li>
          <li>
            <strong>Como mudar horários e bairros:</strong> também em “Editar fila”, na mesma tela.
          </li>
          <li>
            <strong>Distribuição manual:</strong> para repartir leads antigos sem responsável de uma
            vez, use a <Link href="/admin/leads">tela de Leads</Link> (botão “Distribuir fila”).
          </li>
        </ul>
      </section>

      <RoulettePanel />
    </>
  );
}
