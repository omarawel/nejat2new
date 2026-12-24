import { MetadataRoute } from 'next';
import { CURATED_BLOG_POSTS } from '@/lib/default-blog-posts';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://nejatpro.com';
  const now = new Date();

  // Only include substantive, public, publisher-content pages (no auth/checkout/thin/utility-only pages)
  const publicPaths = [
    '/',
    '/about',
    '/blog',
    '/prayer-times',
    '/azan',
    '/compass',
    '/zakat-calculator',
    '/quran',
    '/quran/30juz',
    '/hadith',
    '/hadith-of-the-day',
    '/verse-of-the-day',
    '/khutbah-of-the-week',
    '/prophet-post-of-the-day',
    '/hijri-calendar',
    '/tasbih-counter',
    '/islamic-names',
    '/islamic-library',
    '/prophets',
    '/sahaba',
    '/arabic-basics',
    '/arabic-numbers',
    '/arkan-al-iman',
    '/arkan-al-islam',
    '/asma-ul-husna',
    '/islam-meaning',
    '/dhikr',
    '/rays-of-islam',
    '/dua',
    '/nikah',
    '/food-rules',
    '/finances',
    '/prayer-on-time',
    '/wudu',
    '/ghusul',
    '/akhlaq',
    '/hajj-umrah',
    '/hereafter',
    '/hisnul-muslim',
    '/islamic-dynasties',
    '/islamic-education',
    '/islamic-fashion',
    '/islamic-miracles',
    '/islamic-months',
    '/islamic-quotes',
    '/islamic-stories',
    '/ladies-special',
    '/reverts-corner',
    '/janazah',
    '/jummah',
    '/prophetic-medicine',
    '/quran-miracles',
    '/ramadan-fasting',
    '/travel-etiquette',
    '/types-of-salah',
    '/civilization',
    '/namaz',
    '/holy-places',
    '/dreams-in-islam',
  ];

  const highPriorityPaths = new Set(['/blog', '/quran', '/hadith', '/prayer-times', '/azan', '/compass', '/zakat-calculator']);

  const staticEntries: MetadataRoute.Sitemap = publicPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === '/' || path === '/blog' || path === '/prayer-times' ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : highPriorityPaths.has(path) ? 0.9 : 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = CURATED_BLOG_POSTS.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticEntries, ...blogEntries];
}
