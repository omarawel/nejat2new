import type { MetadataRoute } from 'next';

const PRIVATE_DISALLOW_PATHS = [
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
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: 'Google-adstxt',
        allow: '/',
      },
      {
        userAgent: ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Google-Extended', 'PerplexityBot'],
        allow: '/',
        disallow: PRIVATE_DISALLOW_PATHS,
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: PRIVATE_DISALLOW_PATHS,
      },
    ],
    host: 'https://nejatpro.com',
    sitemap: 'https://nejatpro.com/sitemap.xml',
  };
}
