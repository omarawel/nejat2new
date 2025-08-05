import type {Metadata} from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { LanguageProvider } from '@/components/language-provider';
import { AppHeader } from '@/components/layout/header';
import { Toaster } from '@/components/ui/toaster';
import { Suspense } from 'react';
import { Footer } from '@/components/layout/footer';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  metadataBase: new URL('https://nejat.com'),
  title: {
    default: 'Nejat Pro: Your Digital Islamic Companion',
    template: '%s | Nejat Pro',
  },
  description: 'Your guide to Islamic knowledge and practice. Explore the Quran, Hadith, Prayer Times, Qibla and use AI-powered tools for your spiritual journey.',
  keywords: ['Islam', 'Quran', 'Hadith', 'Prayer Times', 'Qibla', 'Nejat', 'Dua', 'Islamic Knowledge', 'Muslim', 'Nejat Pro'],
  manifest: '/manifest.json',
};

const NoFlash = () => {
    const script = `
        (function() {
            try {
                const theme = localStorage.getItem('nejat-digital-theme') || 'dark';
                const root = document.documentElement;
                root.classList.remove('light', 'dark', 'rose', 'blue', 'black', 'teal');
                root.classList.add(theme);
            } catch (e) {}
        })();
    `;
    return <script dangerouslySetInnerHTML={{ __html: script }} />;
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Nejat Pro',
  url: 'https://nejat.com',
  potentialAction: {
    '@type': 'SearchAction',
    target: 'https://nejat.com/quran?q={search_term_string}',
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
          <NoFlash />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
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
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
