import type { Metadata } from 'next';
import { Analytics } from '@/components/Analytics';
import { CaptureCampaign } from '@/components/CaptureCampaign';
import { JsonLd } from '@/components/JsonLd';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { getSiteUrl, organizationJsonLd, siteConfig } from '@/lib/seo';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.shortName,
  category: 'real estate',
  formatDetection: { email: false, address: false, telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={siteConfig.language}>
      <body>
        <CaptureCampaign />
        <Analytics />
        <JsonLd data={organizationJsonLd()} />
        {children}
        <WhatsAppButton />
      </body>
    </html>
  );
}
