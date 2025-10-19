
import type {Metadata} from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { LanguageProvider } from '@/components/language-provider';
import { AppHeader } from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import { Suspense } from 'react';
import { Footer } from '@/components/layout/footer';
import { Inter } from 'next/font/google';
import { CookieBanner } from '@/components/cookie-banner';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  metadataBase: new URL('https://nejatpro.com'),
  title: {
    default: 'Nejat Pro: Your Digital Islamic Companion for Quran, Hadith & Prayer',
    template: '%s | Nejat Pro',
  },
  description: 'Nejat Pro is your comprehensive digital Islamic platform and all-in-one guide to knowledge and practice. Explore the Quran, Hadith, get accurate Prayer Times, find the Qibla, and use unique AI-powered tools for your spiritual journey.',
  keywords: [
    // General high-level keywords
    'islamic app', 'muslim app', 'islamic platform', 'islamic website', 'muslim companion', 'islamic content', 'islamic resources', 'islamic tools', 'learn Islam',
    // German specific general
    'islamische app', 'islamische plattform', 'islamische webseite', 'muslimische app', 'Islam lernen', 'islamische inhalte', 'Koran online', 'Hadith deutsch', 'Qibla Kompass', 'Zakat Rechner',
    // Core topics
    'Islam', 'Quran', 'Hadith', 'Prayer Times', 'Qibla', 'Dua', 'Salah', 'Namaz', 'Zakat', 'Koran', 'Gebetszeiten',
    // Specific features
    'Dhikr', 'Tasbih', 'Hisnul Muslim', 'Asma-ul-Husna', 'Islamic Stories', 'Prophetic Medicine',
    'Hajj', 'Umrah', 'Ramadan', 'Zakat Calculator', 'Dua Generator',
    // Brand
    'Nejat', 'Nejatpro', 'Nejat Pro'
  ],
  manifest: '/manifest.json',
  authors: [{ name: 'Nejat Pro Team', url: 'https://nejatpro.com/about' }],
  creator: 'Omar Awel',
  publisher: 'Nejat Pro',
  openGraph: {
    type: 'website',
    url: 'https://nejatpro.com',
    title: 'Nejat Pro: Your Digital Islamic Platform',
    description: 'Your all-in-one platform for Islamic knowledge and practice: Quran, Hadith, Prayer Times, Qibla, and unique AI-powered spiritual tools.',
    siteName: 'Nejat Pro',
    images: [
      {
        url: 'https://nejatpro.com/og-image.png', // It's a good practice to have an OG image
        width: 1200,
        height: 630,
        alt: 'Nejat Pro Logo and Feature Showcase',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Nejat Pro: Your Digital Islamic Companion',
    description: 'Explore the Quran, Hadith, Prayer Times, and unique AI tools for your spiritual journey on Nejat Pro.',
    // creator: '@yourtwitterhandle', // Add your Twitter handle if you have one
    images: ['https://nejatpro.com/og-image.png'],
  },
  other: {
    'google-adsense-account': 'ca-pub-5395834416812530',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Nejat Pro',
      url: 'https://nejatpro.com',
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://nejatpro.com/quran?q={search_term_string}'
        },
        'query-input': 'required name=search_term_string',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Nejat Pro',
        logo: {
          '@type': 'ImageObject',
          url: 'https://nejatpro.com/logo.png',
        },
      },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'Nejat Pro',
      operatingSystem: 'Web, Android, iOS',
      applicationCategory: 'LifestyleApplication',
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        ratingCount: '250', // Example count
      },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'EUR',
      },
      description: 'Your comprehensive digital Islamic platform and all-in-one guide to knowledge and practice. Explore the Quran, Hadith, get accurate Prayer Times, find the Qibla, and use unique AI-powered tools for your spiritual journey.',
      keywords: 'islamische app, muslim app, islamic app, Quran, Hadith, Gebetszeiten, Nejat, NejatPro',
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
          <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5395834416812530" crossOrigin="anonymous"></script>
          <link rel="manifest" href="/manifest.json" />
          <link rel="icon" href="/logo.svg" type="image/svg+xml" />
          
          {/* Apple PWA Meta Tags */}
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="default" />
          <meta name="apple-mobile-web-app-title" content="Nejat Pro" />
          <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
          <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
          <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192x192.png" />
          <link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-192x192.png" />

      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <LanguageProvider>
            <div className="flex flex-col min-h-screen">
              <AppHeader />
              <main className="flex-grow">
                  <Suspense>
                    {children}
                  </Suspense>
              </main>
              <Footer />
            </div>
            <Toaster />
            <CookieBanner />
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
