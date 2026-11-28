import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/dashboard/',
          '/profile/',
          '/offline',
          '/login',
          '/signup',
          '/et-pricing',
        ],
      },
    ],
    sitemap: 'https://nejatpro.com/sitemap.xml',
  };
}
