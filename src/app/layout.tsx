
import type {Metadata, Viewport} from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/theme-provider';
import { LanguageProvider } from '@/components/language-provider';
import { AppHeader } from '@/components/layout/header';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { Toaster } from '@/components/ui/toaster';
import { Suspense } from 'react';
import { Footer } from '@/components/layout/footer';
import { Inter } from 'next/font/google';
import { getSiteSettings } from '@/lib/site-settings';
import { PrayerNotificationManager } from '@/components/prayer-notification-manager';
import { StudyReminderRunner } from '@/components/reminders/study-reminder-runner';
import { AppVersionGuard } from '@/components/app-version-guard';
import { AdSenseLoader, FeatureGoogleAd } from '@/components/adsense-loader';
import { buildGlobalGraphSchema, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/seo';
import { INITIAL_LANGUAGE_HEAD_SCRIPT } from '@/lib/language-detection';
import { ContactSettingsProvider } from '@/components/contact-settings-provider';
import {
  ADSENSE_CLIENT_ID,
  ADSENSE_SCRIPT_ID,
  ADSENSE_SCRIPT_SRC,
  INITIAL_ADSENSE_HEAD_SCRIPT,
} from '@/lib/adsense-policy';

const inter = Inter({ subsets: ['latin'], variable: '--font-body' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const favicon = settings?.faviconUrl || '/icon-192.png';

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: 'Nejat Pro – Islamic Companion: Quran, Hadith & Prayer Times',
      template: `%s | ${SITE_NAME}`,
    },
    description:
      'Explore the Holy Quran, authentic Hadiths, daily prayer times, Adhan alerts, Qibla compass, and Zakat calculator on Nejat Pro in German and English.',
    keywords: [
      'Nejat Pro',
      'nejatpro',
      'Islamic platform',
      'Muslim companion app',
      'Holy Quran online',
      'Quran German English translation',
      'authentic Hadith collection',
      'Sahih al-Bukhari',
      'Sahih Muslim',
      'Islamic prayer times',
      'Salat times calculator',
      'Adhan push notifications',
      'Qibla compass online',
      'Zakat calculator Nisab',
      'Dhikr and Dua',
      'Hisnul Muslim',
      'islamische Plattform',
      'digitaler islamischer Begleiter',
      'Koran online lesen Deutsch',
      'Hadith Deutsch Sammlung',
      'Gebetszeiten berechnen',
      'Azan Benachrichtigung',
      'Qibla Kompass online',
      'Zakat Rechner',
      'islamisches Wissen',
    ],
    applicationName: SITE_NAME,
    category: 'Religion & Spirituality',
    manifest: '/manifest.json',
    icons: {
      icon: favicon,
      apple: '/icon-192.png',
    },
    authors: [{ name: 'Nejat Pro Editorial Team', url: `${SITE_URL}/about` }],
    creator: 'Omar Awel',
    publisher: SITE_NAME,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    openGraph: {
      type: 'website',
      url: SITE_URL,
      locale: 'de_DE',
      alternateLocale: ['en_US'],
      title: 'Nejat Pro – Islamic Companion: Quran, Hadith & Prayer Times',
      description:
        'Explore the Holy Quran, authentic Hadiths, daily prayer times, Adhan alerts, Qibla compass, and Zakat calculator on Nejat Pro in German and English.',
      siteName: SITE_NAME,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 512,
          height: 512,
          alt: 'Nejat Pro – Bilingual Islamic Knowledge & Prayer Companion',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Nejat Pro – Islamic Companion: Quran, Hadith & Prayer Times',
      description:
        'Bilingual German & English platform for the Holy Quran, authentic Hadiths, daily prayer times, Adhan alerts, Qibla compass, and Zakat calculation.',
      images: [DEFAULT_OG_IMAGE],
    },
    alternates: {
      canonical: SITE_URL,
      languages: {
        'de-DE': SITE_URL,
        'en-US': `${SITE_URL}?lang=en`,
        'x-default': SITE_URL,
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const globalSchema = buildGlobalGraphSchema();

  const initialThemeScript = `(function(){try{var r=document.documentElement;var k="nejat-digital-theme";var t=null;try{t=window.localStorage.getItem(k);}catch(e){}var theme=(t==="light"||t==="dark")?t:"dark";r.classList.remove("light","dark","rose","blue","black","teal");r.classList.add(theme);r.style.colorScheme=theme;r.style.backgroundColor=theme==="dark"?"#090909":"#ffffff";var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute("content",theme==="dark"?"#090909":"#ffffff");}if(window.location.pathname==="/quran/mushaf"){var sp=new URLSearchParams(window.location.search);if(sp.has("page")||sp.has("surah")||sp.has("juz")){r.dataset.mushafReader="open";}}}catch(e){var d=document.documentElement;d.classList.add("dark");d.style.colorScheme="dark";d.style.backgroundColor="#090909";}})();`;

  return (
    <html lang="de" className="dark" suppressHydrationWarning>
      <head>
          <meta name="color-scheme" content="dark light" />
          <meta name="theme-color" content="#090909" />
          <script
            id="nejat-theme-init"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: initialThemeScript }}
          />
          {/* Google AdSense ownership verification + official head tag (Google GDPR CMP handles consent; /quran pauses ad requests) */}
          <meta name="google-adsense-account" content={ADSENSE_CLIENT_ID} />
          <script
            id="nejat-adsense-guard"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: INITIAL_ADSENSE_HEAD_SCRIPT }}
          />
          <script
            id={ADSENSE_SCRIPT_ID}
            async
            src={ADSENSE_SCRIPT_SRC}
            crossOrigin="anonymous"
          />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="Nejat Pro" />
          <script
            id="nejat-language-init"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: INITIAL_LANGUAGE_HEAD_SCRIPT }}
          />
          <script
            id="nejat-global-schema"
            type="application/ld+json"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: JSON.stringify(globalSchema) }}
          />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider>
          <LanguageProvider>
            <ContactSettingsProvider>
              <AppHeader />
              <div
                data-app-shell="true"
                className="flex flex-col min-h-screen pt-[calc(3.5rem+env(safe-area-inset-top))] sm:pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
              >
                <main className="flex-grow">
                    <Suspense>
                      {children}
                    </Suspense>
                    <FeatureGoogleAd />
                </main>
                <Footer />
              </div>
              <MobileBottomNav />
              <AppVersionGuard />
              <AdSenseLoader />
              <PrayerNotificationManager />
              <StudyReminderRunner />
              <Toaster />
            </ContactSettingsProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
