import type { Metadata } from 'next';
import { Cormorant_Garamond, Jost } from 'next/font/google';
import { SALON_INFO, SERVICES } from '@/data/salon';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const jost = Jost({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const siteTitle = 'DB Hair Salon | Estilistas de Lujo en Tampa, FL';
const siteDescription =
  'Un santuario de estilo y lujo en Tampa, Florida. Color experto, cortes de precisión y atención personalizada. Reserva tu cita en DB Hair Salon.';

export const metadata: Metadata = {
  ...(SALON_INFO.siteUrl ? { metadataBase: new URL(SALON_INFO.siteUrl) } : {}),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    type: 'website',
    locale: 'es_US',
    siteName: SALON_INFO.name,
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: '/images/hero.webp',
        width: 1920,
        height: 1279,
        alt: 'DB Hair Salon — Estilistas de Lujo en Tampa, FL',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
    images: ['/images/hero.webp'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HairSalon',
  name: SALON_INFO.name,
  description: siteDescription,
  telephone: SALON_INFO.phoneDisplay,
  address: {
    '@type': 'PostalAddress',
    addressLocality: SALON_INFO.city,
    addressRegion: SALON_INFO.region,
    addressCountry: 'US',
  },
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '09:00',
      closes: '20:00',
    },
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: 'Saturday',
      opens: '10:00',
      closes: '18:00',
    },
  ],
  sameAs: SALON_INFO.social.map((item) => item.url),
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Servicios Premium',
    itemListElement: SERVICES.map((service) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: service.title,
        description: service.desc,
      },
    })),
  },
  ...(SALON_INFO.siteUrl ? { url: SALON_INFO.siteUrl } : {}),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
