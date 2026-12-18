import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: 'Google-adstxt',
        allow: '/',
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/dashboard/',
          '/profile/',
          '/favorites',
          '/diary',
          '/reminders',
          '/memorization',
          '/missed-fasts',
          '/learning-path',
          '/offline',
          '/login',
          '/signup',
          '/et-pricing',
          '/subscribe',
          '/donations',
          '/insights',
          '/quranic-emotion',
          '/halal-haram-checker',
          '/dua-generator',
          '/verse-finder',
          '/greeting-card',
        ],
      },
    ],
    sitemap: 'https://nejatpro.com/sitemap.xml',
  };
}
