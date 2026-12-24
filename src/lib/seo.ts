import type { Metadata } from 'next';

export const SITE_URL = 'https://nejatpro.com';
export const SITE_NAME = 'Nejat Pro';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/icon-512.png`;

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords: string[];
  type?: 'website' | 'article';
  image?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  type = 'website',
  image = DEFAULT_OG_IMAGE,
}: PageMetadataOptions): Metadata {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const canonicalUrl = normalizedPath === '/' ? SITE_URL : `${SITE_URL}${normalizedPath}`;
  const langEnUrl =
    normalizedPath === '/' ? `${SITE_URL}?lang=en` : `${canonicalUrl}?lang=en`;

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'de-DE': canonicalUrl,
        'en-US': langEnUrl,
        'x-default': canonicalUrl,
      },
    },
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
      type,
      url: canonicalUrl,
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      locale: 'de_DE',
      alternateLocale: ['en_US'],
      images: [
        {
          url: image,
          width: 512,
          height: 512,
          alt: `${title} – ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [image],
    },
  };
}

export function buildGlobalGraphSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: 'Nejat',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: DEFAULT_OG_IMAGE,
          width: 512,
          height: 512,
        },
        founder: {
          '@type': 'Person',
          name: 'Omar Awel',
        },
        email: 'contact@nejatpro.com',
        description:
          'Nejat Pro is a bilingual (German and English) Islamic knowledge and utility platform offering the Holy Quran, authentic Hadith collections, accurate daily prayer times, Adhan push alerts, Qibla compass, Zakat calculator, and educational guides.',
        knowsAbout: [
          'Holy Quran',
          'Hadith Sciences',
          'Islamic Prayer Times (Salat)',
          'Adhan and Iqamah',
          'Qibla Direction',
          'Zakat Calculation',
          'Islamic Jurisprudence (Fiqh)',
          'Dhikr and Prophetic Supplications (Hisnul Muslim)',
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: 'contact@nejatpro.com',
          availableLanguage: ['German', 'English'],
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description:
          'Bilingual German and English digital Islamic companion for Quran study, authentic Hadiths, daily prayer times, Adhan alerts, Qibla finder, and Zakat calculation.',
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        inLanguage: ['de', 'en'],
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/quran?search={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'WebApplication',
        '@id': `${SITE_URL}/#webapp`,
        name: SITE_NAME,
        url: SITE_URL,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Islamic Companion & Reference Platform',
        operatingSystem: 'Web, iOS PWA, Android PWA',
        browserRequirements: 'Requires a modern web browser with JavaScript enabled',
        inLanguage: ['de', 'en'],
        isAccessibleForFree: true,
        publisher: {
          '@id': `${SITE_URL}/#organization`,
        },
        featureList: [
          'Complete Holy Quran with Arabic script, German and English translations, and audio recitation',
          'Authentic Hadith collections including Sahih al-Bukhari, Sahih Muslim, and daily Hadiths',
          'Location-based daily prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha) with global calculation methods',
          'Background Adhan Web Push notifications with selectable Muezzin recitations',
          'Interactive GPS Qibla compass showing bearing and distance to the Kaaba in Mecca',
          'Zakat calculator with Nisab threshold guidance for cash, gold, silver, and investments',
          'Curated bilingual Islamic knowledge journal, Dhikr tracker, and structured learning guides',
        ],
        offers: {
          '@type': 'Offer',
          price: '0.00',
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
        },
      },
    ],
  };
}

export function buildFaqPageSchema(items: FaqSchemaItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.path === '/' ? SITE_URL : `${SITE_URL}${item.path}`,
    })),
  };
}
