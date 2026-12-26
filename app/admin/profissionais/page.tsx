import Link from 'next/link';
import type { UserRole } from '@prisma/client';

import { db } from '@/lib/db';
import { requireRole } from '@/lib/auth';
import { commercialTeamWhere } from '@/lib/team-access';
import { createEmployee } from '../usuarios/actions';
import { LeadRoutingFields } from '../usuarios/LeadRoutingFields';

export const dynamic = 'force-dynamic';

const roleNames: Record<string, string> = {
  ADMIN: 'Administrador',
  DIRECTOR: 'Diretor',
  MANAGER: 'Gerente',
  CONSULTANT: 'Corretor',
  EDITOR: 'Editor',
  MARKETING: 'Marketing',
  VIEWER: 'Consulta',
};

const salesRoleNames = { MANAGER: 'Gerente', CONSULTANT: 'Corretor' } as const;
const allRoleNames = {
  DIRECTOR: 'Diretor',
  MANAGER: 'Gerente',
  CONSULTANT: 'Corretor',
  EDITOR: 'Editor',
  MARKETING: 'Marketing',
  VIEWER: 'Consulta',
} as const;

const notices: Record<string, string> = {
  created:
    'Profissional cadastrado. O provedor aceitou o e-mail com link de acesso e senha inicial. Peça ao corretor que confira a caixa de entrada e o spam.',
  'created-email-failed':
    'Profissional cadastrado, mas o envio do e-mail não foi confirmado. Use “Enviar link de acesso” na tela completa de usuários.',
  'email-unavailable':
    'O serviço de e-mail precisa ser configurado para enviar os acessos. Nenhuma nova conta foi criada por esta tentativa.',
  routing: 'Escolha fila geral ou informe de 1 a 30 bairros válidos para a fila regional.',
  invalid: 'Confira os dados. A senha precisa ter pelo menos 12 caracteres.',
  duplicate: 'Este e-mail já está cadastrado.',
};

/**
 * Área única de Profissionais: ver a equipe e cadastrar gente nova no mesmo
 * lugar. Os ajustes finos continuam nas telas completas (Usuários e acessos
 * e Equipe e atendimento), ligadas ao fim desta página.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const actor = await requireRole(['ADMIN', 'DIRECTOR', 'MANAGER']);
  const canRegister = actor.role === 'ADMIN' || actor.role === 'DIRECTOR';
  const { result } = await searchParams;

  const peopleWhere =
    actor.role === 'MANAGER'
      ? commercialTeamWhere(actor)
      : actor.role === 'DIRECTOR'
        ? { role: { in: ['MANAGER', 'CONSULTANT'] as UserRole[] } }
        : {};

  const [people, managers] = await Promise.all([
    db.user.findMany({
      where: peopleWhere,
      orderBy: [{ role: 'asc' }, { name: 'asc' }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        acceptsLeads: true,
        leadCapacity: true,
        serviceRegions: true,
        manager: { select: { name: true, email: true } },
        _count: {
          select: { assignedLeads: { where: { status: { notIn: ['WON', 'LOST'] } } } },
        },
      },
      take: 200,
    }),
    canRegister
      ? db.user.findMany({
          where: { role: 'MANAGER', isActive: true },
          select: { id: true, name: true, email: true },
          orderBy: { name: 'asc' },
        })
      : Promise.resolve([]),
  ]);

  const manageableRoles = actor.role === 'ADMIN' ? allRoleNames : salesRoleNames;
  const receiving = people.filter((person) => person.isActive && person.acceptsLeads).length;

  return (
    <>
      <div className="eyebrow">Equipe</div>
      <h1>Profissionais</h1>
      <p>
        Todo mundo que trabalha no CRM, num lugar só: veja quem é quem, quem está recebendo leads e
        cadastre gente nova sem sair daqui.
      </p>
      {result && notices[result] && <p role="status">{notices[result]}</p>}

      <div className="kpis">
        <div className="kpi">
          <b>{people.length}</b>Profissionais
        </div>
        <div className="kpi">
          <b>{receiving}</b>Recebendo leads agora
        </div>
      </div>

      <section className="admin-card">
        <div className="head">
          <div>
            <div className="eyebrow">Equipe</div>
            <h2>Quem é quem</h2>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Profissional</th>
                <th>Função</th>
                <th>Situação</th>
                <th>Recebimento de leads</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {people.map((person) => (
                <tr key={person.id}>
                  <td>
                    <b>{person.name || 'Sem nome'}</b>
                    <br />
                    <small>{person.email}</small>
                    {person.manager && (
                      <>
                        <br />
                        <small>Gerente: {person.manager.name || person.manager.email}</small>
                      </>
                    )}
                  </td>
                  <td>{roleNames[person.role] ?? person.role}</td>
                  <td>{person.isActive ? 'Ativo' : 'Bloqueado'}</td>
                  <td>
                    {person.isActive && person.acceptsLeads ? 'Recebendo' : 'Não recebe'} ·{' '}
                    {person._count.assignedLeads}/{person.leadCapacity} leads ativos
                    <br />
                    <small>{person.serviceRegions.join(', ') || 'Todas as regiões'}</small>
                  </td>
                  <td>
                    <div className="lead-actions">
                      <Link href={`/admin/leads?responsible=${encodeURIComponent(person.id)}`}>
                        Leads dele
                      </Link>
                      {canRegister && person.role !== 'ADMIN' && (
                        <Link href="/admin/usuarios">Ajustar acesso</Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {people.length === 0 && (
                <tr>
                  <td colSpan={5}>Nenhum profissional cadastrado ainda.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {canRegister && (
        <form action={createEmployee} className="admin-card form-grid">
          <h2>Cadastrar profissional</h2>
          <input type="hidden" name="returnTo" value="profissionais" />
          <label>
            Nome
            <input name="name" minLength={2} maxLength={100} required />
          </label>
          <label>
            E-mail de acesso
            <input name="email" type="email" required />
          </label>
          <label>
            Função
            <select name="role" required defaultValue="CONSULTANT">
              {Object.entries(manageableRoles).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Senha inicial individual (opcional)
            <input name="password" type="password" minLength={12} autoComplete="new-password" />
          </label>
          <label>
            Recebimento de leads
            <select name="acceptsLeads" defaultValue="false">
              <option value="false">Indisponível</option>
              <option value="true">Disponível</option>
            </select>
          </label>
          <label>
            Capacidade de leads ativos
            <input name="leadCapacity" type="number" min={1} max={500} defaultValue={30} required />
          </label>
          <LeadRoutingFields />
          <label>
            Gerente responsável pelo corretor
            <select name="managerId" defaultValue="">
              <option value="">Sem gerente vinculado</option>
              {managers.map((manager) => (
                <option key={manager.id} value={manager.id}>
                  {manager.name || manager.email}
                </option>
              ))}
            </select>
          </label>
          <p>
            Ao criar o acesso, o profissional recebe por e-mail o link da plataforma, o e-mail de
            login e a senha inicial. Se deixar a senha em branco, o sistema gera uma individual. Ele
            troca em Minha conta depois de entrar.
          </p>
          <button className="btn" type="submit">
            Criar acesso
          </button>
        </form>
      )}

      <section className="admin-card">
        <div className="eyebrow">Ajustes completos</div>
        <h2>Precisa de mais detalhe?</h2>
        <ul>
          {canRegister && (
            <li>
              <Link href="/admin/usuarios">Usuários e acessos</Link> — trocar função, bloquear
              acesso, reenviar link de senha e ajustar a fila de cada um.
            </li>
          )}
          <li>
            <Link href="/admin/equipe">Equipe e atendimento</Link> — desempenho da equipe: primeiros
            contatos, follow-ups vencidos e leads parados por profissional.
          </li>
        </ul>
      </section>
    </>
  );
}
