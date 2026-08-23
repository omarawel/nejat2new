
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
import { getSiteSettings } from '@/lib/site-settings';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const favicon = settings?.faviconUrl || '/logo.svg';

  return {
    metadataBase: new URL('https://nejatpro.com'),
    title: {
      default: 'Nejat Pro: Your Digital Islamic Companion for Quran, Hadith & Prayer',
      template: '%s | Nejat Pro',
    },
    description: 'Nejat Pro is your comprehensive digital Islamic platform and all-in-one guide to knowledge and practice. Explore the Quran, Hadith, get accurate Prayer Times, find the Qibla, and use unique AI-powered tools for your spiritual journey.',
    keywords: [
      'islamic app', 'muslim app', 'islamic platform', 'islamic website', 'muslim companion', 'islamic content', 'islamic resources', 'islamic tools', 'learn Islam',
      'islamische app', 'islamische plattform', 'islamische webseite', 'muslimische app', 'Islam lernen', 'islamische inhalte', 'Koran online', 'Hadith deutsch', 'Qibla Kompass', 'Zakat Rechner',
      'Islam', 'Quran', 'Hadith', 'Prayer Times', 'Qibla', 'Dua', 'Salah', 'Namaz', 'Zakat', 'Koran', 'Gebetszeiten',
      'Dhikr', 'Tasbih', 'Hisnul Muslim', 'Asma-ul-Husna', 'Islamic Stories', 'Prophetic Medicine',
      'Hajj', 'Umrah', 'Ramadan', 'Zakat Calculator', 'Dua Generator',
      'Nejat', 'Nejatpro', 'Nejat Pro'
    ],
    manifest: '/manifest.json',
    icons: {
      icon: favicon,
      apple: favicon,
    },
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
          url: 'https://nejatpro.com/og-image.png',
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
      images: ['https://nejatpro.com/og-image.png'],
    }
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
          <Script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5395834416812530"
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="Nejat Pro" />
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
