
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
  description: 'Nejat Pro is your all-in-one guide to Islamic knowledge and practice. Explore the Quran, Hadith, get accurate Prayer Times, find the Qibla, and use unique AI-powered tools for your spiritual journey.',
  keywords: [
    'Islam', 'Quran', 'Hadith', 'Prayer Times', 'Qibla', 'Nejat', 'Nejatpro', 'Nejat Pro', 'Dua', 'Islamic Knowledge', 'Muslim', 'Islamic App',
    'Islamische Inhalte', 'Koran online', 'Hadith deutsch', 'Gebetszeiten', 'Qibla Kompass', 'Zakat Rechner', 'Islam lernen',
    'Islamic content', 'learn Islam', 'Zakat calculator', 'Dua generator', 'Hisnul Muslim', 'Islamic stories', 'Prophetic medicine',
    'Salah', 'Namaz', 'Dhikr', 'Tasbih', 'Hajj', 'Umrah', 'Ramadan'
  ],
  manifest: '/manifest.json',
  authors: [{ name: 'Nejat Pro Team', url: 'https://nejatpro.com/about' }],
  creator: 'Omar Awel',
  publisher: 'Nejat Pro',
  openGraph: {
    type: 'website',
    url: 'https://nejatpro.com',
    title: 'Nejat Pro: Your Digital Islamic Companion',
    description: 'Your all-in-one guide to Islamic knowledge: Quran, Hadith, Prayer Times, Qibla, and AI-powered spiritual tools.',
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
      url: 'https://nejatpro.com/logo.png', // Add a URL to your logo
    },
  },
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
