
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
    default: 'Nejat Pro: Your Digital Islamic Companion',
    template: '%s | Nejat Pro',
  },
  description: 'Nejat Pro is your guide to Islamic knowledge and practice. Explore the Quran, Hadith, Prayer Times, Qibla and use AI-powered tools for your spiritual journey.',
  keywords: [
    'Islam', 'Quran', 'Hadith', 'Prayer Times', 'Qibla', 'Nejat', 'Nej', 'Nejatpro', 'Nejat Pro', 'Dua', 'Islamic Knowledge', 'Muslim',
    'Islamische Inhalte', 'Koran online', 'Hadith deutsch', 'Gebetszeiten', 'Qibla Kompass', 'Zakat Rechner', 'Islam lernen',
    'Islamic content', 'learn Islam', 'Zakat calculator', 'Dua generator', 'Hisnul Muslim', 'Islamic stories', 'Prophetic medicine'
  ],
  manifest: '/manifest.json',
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
    target: 'https://nejatpro.com/quran?q={search_term_string}',
    'query-input': 'required name=search_term_string',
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
