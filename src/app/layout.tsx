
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

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const favicon = settings?.faviconUrl || '/logo.svg';

  return {
    metadataBase: new URL('https://nejatpro.com'),
    title: {
      default: 'Nejat Pro: Dein digitaler islamischer Begleiter | Koran, Hadith & Gebet',
      template: '%s | Nejat Pro',
    },
    description: 'Nejat Pro ist deine umfassende islamische Plattform für den Alltag. Mit präzisen Gebetszeiten, Qibla-Kompass, digitalem Koran, authentischen Hadithen und innovativen KI-Tools wie dem Dua-Generator und Halal-Checker.',
    keywords: [
      'islamische app', 'muslimische app', 'digitaler islamischer begleiter', 'koran online lesen', 'hadith deutsch', 'gebetszeiten deutschland', 'qibla kompass online', 'zakat rechner', 'dua generator ki', 'halal haram checker',
      'islamic app', 'muslim app', 'quran online', 'hadith english', 'prayer times', 'qibla finder', 'dua generator ai', 'learn islam', 'nejat pro', 'nejatpro'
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
      title: 'Nejat Pro: Wissen und Praxis im digitalen Zeitalter',
      description: 'Die All-in-One Plattform für Muslime. Entdecke den Koran, Hadithe und smarte KI-Funktionen für deine spirituelle Reise.',
      siteName: 'Nejat Pro',
      images: [
        {
          url: 'https://nejatpro.com/og-image.png',
          width: 1200,
          height: 630,
          alt: 'Nejat Pro Dashboard Vorschau',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Nejat Pro: Dein Begleiter für den Iman',
      description: 'Präzise Gebetszeiten, Koran-Studium und innovative KI-Tools auf einer Plattform.',
      images: ['https://nejatpro.com/og-image.png'],
    },
    alternates: {
      canonical: 'https://nejatpro.com',
      languages: {
        'de-DE': 'https://nejatpro.com',
        'en-US': 'https://nejatpro.com?lang=en',
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning>
      <head>
          {/* Google AdSense Inhaberschaftsbestätigung & Script */}
          {/* Wir nutzen einen Standard-Tag statt next/script, um data-nscript Warnungen zu vermeiden */}
          <script
            async
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5395834416812530"
            crossOrigin="anonymous"
          ></script>
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="Nejat Pro" />
          <meta name="google-adsense-account" content="ca-pub-5395834416812530" />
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
