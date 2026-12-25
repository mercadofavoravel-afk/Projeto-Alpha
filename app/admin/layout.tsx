import type { Metadata } from 'next';
import Link from 'next/link';
import type { UserRole } from '@prisma/client';

import { logoutAction } from '@/app/login/actions';
import { requireUser } from '@/lib/auth';
import { hasPermission } from '@/lib/permissions';
import { alphaPath } from '@/lib/public-path';
import { LeadAttention } from './LeadAttention';
import { RoulettePresence } from './RoulettePresence';
import { NexusShell } from './NexusShell';
import './nexus.css';

export const metadata: Metadata = {
  title: 'Alpha Nexus | Central comercial',
  manifest: alphaPath('/manifest.webmanifest'),
  icons: {
    icon: alphaPath('/icons/alpha-192.png'),
    apple: alphaPath('/icons/alpha-192.png'),
  },
  appleWebApp: {
    capable: true,
    title: 'Alpha Nexus',
    statusBarStyle: 'default',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

function AdminLinks({ role }: { role: UserRole }) {
  return (
    <>
      <div className="nexus-nav-group">Início</div>
      <Link href="/admin">Central</Link>

      {hasPermission(role, 'crm:read') && (
        <>
          <div className="nexus-nav-group">Vendas</div>
          <Link href="/admin/leads">Leads</Link>

          {hasPermission(role, 'crm:manage') && (
            <Link href="/admin/leads/entrada">Cadastrar e importar leads</Link>
          )}
          {hasPermission(role, 'crm:manage') && (
            <Link href="/admin/campanhas-email">Disparador de e-mail</Link>
          )}
          {hasPermission(role, 'crm:manage') && <Link href="/admin/painel-ia">Painel de IA</Link>}
          {hasPermission(role, 'crm:manage') && <Link href="/admin/sdr-voz">SDR de voz</Link>}
          {hasPermission(role, 'crm:manage') && (
            <Link href="/admin/disparador-whatsapp">Disparador de WhatsApp</Link>
          )}
          <Link href="/admin/leads/kanban">Funil de vendas</Link>

          <Link href="/admin/agenda">Agenda e próximas ações</Link>
          {['ADMIN', 'DIRECTOR', 'MANAGER', 'CONSULTANT'].includes(role) && (
            <Link href="/admin/roleta">Fila de atendimento</Link>
          )}
          {['ADMIN', 'DIRECTOR', 'MANAGER'].includes(role) && (
            <Link href="/admin/equipe">Equipe comercial</Link>
          )}
        </>
      )}

      {hasPermission(role, 'catalog:write') && (
        <>
          <div className="nexus-nav-group">Produtos e conteúdo</div>
          <Link href="/admin/empreendimentos">Empreendimentos</Link>

          <Link href="/admin/bairros">Bairros</Link>

          <Link href="/admin/incorporadoras">Incorporadoras</Link>

          <Link href="/admin/fontes">Fontes de material</Link>

          <Link href="/admin/discovery">Novos empreendimentos</Link>

          <Link href="/admin/artigos">Artigos do site</Link>
          {['ADMIN', 'DIRECTOR'].includes(role) && (
            <Link href="/admin/artigos/desempenho">Resultados dos artigos</Link>
          )}

          <Link href="/admin/conteudo">Calendário e postagens</Link>
        </>
      )}

      {hasPermission(role, 'media:write') && (
        <>
          <div className="nexus-nav-group">Materiais</div>
          <Link href="/admin/acervo">Acervo de materiais</Link>

          <Link href="/admin/midia">Fotos e vídeos</Link>
        </>
      )}

      {(hasPermission(role, 'analytics:read') || hasPermission(role, 'crm:reports')) && (
        <>
          <div className="nexus-nav-group">Resultados</div>
          {hasPermission(role, 'analytics:read') && (
            <>
              <Link href="/admin/seo">Busca no Google (SEO)</Link>

              <Link href="/admin/canais">Canais que trazem leads</Link>

              <Link href="/admin/analytics">Relatórios</Link>

              <Link href="/admin/recomendacoes">Sugestões de melhoria</Link>
            </>
          )}

          {hasPermission(role, 'crm:reports') && (
            <Link href="/admin/origens">De onde vêm os leads</Link>
          )}
        </>
      )}

      <div className="nexus-nav-group">Configurações</div>
      {hasPermission(role, 'users:manage') && (
        <>
          <Link href="/admin/usuarios">Equipe e acessos</Link>
          <Link href="/admin/integracoes">Integrações de leads</Link>
        </>
      )}
      <Link href="/admin/minha-conta">Minha conta e segurança</Link>
    </>
  );
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const roleNames: Record<string, string> = {
    ADMIN: 'Administrador',
    DIRECTOR: 'Diretor',
    MANAGER: 'Gerente',
    CONSULTANT: 'Corretor',
    EDITOR: 'Editor',
    MARKETING: 'Marketing',
    VIEWER: 'Consulta',
  };
  return (
    <NexusShell
      name={user.name || 'Minha conta'}
      role={roleNames[user.role] || user.role}
      navigation={<AdminLinks role={user.role} />}
      logout={
        <form action={logoutAction}>
          <button className="side-button">Sair</button>
        </form>
      }
    >
      {hasPermission(user.role, 'crm:read') && <LeadAttention />}
      {['ADMIN', 'DIRECTOR', 'MANAGER', 'CONSULTANT'].includes(user.role) && <RoulettePresence />}
      {children}
    </NexusShell>
  );
}
