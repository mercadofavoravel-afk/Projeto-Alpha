import Link from 'next/link';

import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SITE_CONFIG } from '@/lib/site-config';
import { createMetadata } from '@/lib/seo';

export const metadata = createMetadata({
  title: 'Quem somos',
  description:
    'Conheça a Imóveis de Alto Padrão Rio: curadoria de imóveis de alto padrão no Rio de Janeiro, com atendimento reservado e orientado ao perfil de cada cliente.',
  path: '/quem-somos',
});

const neighborhoods = [
  'Leblon',
  'Ipanema',
  'Barra da Tijuca',
  'Copacabana',
  'Flamengo',
  'Laranjeiras',
];

export default function QuemSomosPage() {
  return (
    <>
      <Header />

      <main>
        <section className="collections-hero">
          <div className="wrap collections-hero-grid">
            <div>
              <div className="eyebrow">Quem somos</div>

              <h1>Imóveis de Alto Padrão Rio</h1>
            </div>

            <div className="collections-hero-copy">
              <p>
                Curadoria de imóveis de alto padrão no Rio de Janeiro, com atendimento reservado e
                orientado ao perfil de cada cliente.
              </p>
            </div>
          </div>
        </section>

        <section className="collections-section">
          <div className="wrap">
            <div className="eyebrow">A imobiliária</div>

            <h2>Alto padrão, endereço a endereço.</h2>

            <p>
              A Imóveis de Alto Padrão Rio é uma imobiliária dedicada a imóveis de alto padrão no
              Rio de Janeiro. A imobiliária é conduzida por Waldir Pinheiro.
            </p>

            <p>
              Trabalhamos com empreendimentos selecionados em Leblon, Ipanema, Barra da Tijuca,
              Copacabana, Flamengo e Laranjeiras — para quem busca morar ou investir.
            </p>

            <h2>Onde atuamos</h2>

            <ul>
              {neighborhoods.map((neighborhood) => (
                <li key={neighborhood}>{neighborhood}</li>
              ))}
            </ul>

            <h2>Fale com a gente</h2>

            <p>
              Atendimento reservado e orientado ao seu perfil. Fale direto com a nossa equipe pelo
              WhatsApp ou por e-mail.
            </p>

            <p>
              <a href={SITE_CONFIG.whatsappUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp: {SITE_CONFIG.whatsapp}
              </a>
            </p>

            <p>
              <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
            </p>

            <p>
              <Link className="btn" href="/empreendimentos">
                Ver empreendimentos
              </Link>{' '}
              <Link className="btn" href="/descubra">
                Descobrir meu perfil
              </Link>
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
