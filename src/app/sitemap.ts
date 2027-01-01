import { MetadataRoute } from 'next';
import { CURATED_BLOG_POSTS } from '@/lib/default-blog-posts';
import { getAdminFirestore } from '@/lib/firebase-admin';
import { EDITORIAL_COLLECTION } from '@/lib/content-api-store';

export const revalidate = 300;

const SAFE_SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function toValidDate(value: unknown, fallback: Date): Date {
  if (!value) return fallback;
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const fn = (value as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      try {
        const d = fn.call(value);
        if (!Number.isNaN(d.getTime())) return d;
      } catch {
        return fallback;
      }
    }
  }
  if (typeof value === 'string') {
    const ms = Date.parse(value);
    if (!Number.isNaN(ms)) return new Date(ms);
  }
  return fallback;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
    '/quran/mushaf',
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

  const dailyPaths = new Set([
    '/',
    '/blog',
    '/prayer-times',
    '/hadith-of-the-day',
    '/verse-of-the-day',
    '/prophet-post-of-the-day',
    '/khutbah-of-the-week',
    '/islamic-quotes',
  ]);

  const highPriorityPaths = new Set([
    '/blog',
    '/quran',
    '/quran/mushaf',
    '/hadith',
    '/hadith-of-the-day',
    '/verse-of-the-day',
    '/prophet-post-of-the-day',
    '/khutbah-of-the-week',
    '/prayer-times',
    '/azan',
    '/compass',
    '/zakat-calculator',
  ]);

  const staticEntries: MetadataRoute.Sitemap = publicPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: dailyPaths.has(path) ? 'daily' : 'weekly',
    priority: path === '/' ? 1 : highPriorityPaths.has(path) ? 0.9 : 0.8,
  }));

  const dynamicBlogEntries: MetadataRoute.Sitemap = [];
  const seenSlugs = new Set<string>();

  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection(EDITORIAL_COLLECTION)
      .where('isPublished', '==', true)
      .limit(500)
      .get();

    for (const docSnap of snap.docs) {
      const data = docSnap.data();
      const slug = typeof data.slug === 'string' ? data.slug.trim().toLowerCase() : '';
      if (!slug || !SAFE_SLUG_REGEX.test(slug) || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const lastModified = toValidDate(
        data.updatedAt || data.publishedAt || data.createdAt,
        now
      );
      const isNewsOrKhutbah = data.type === 'news' || data.type === 'khutbah';

      dynamicBlogEntries.push({
        url: `${baseUrl}/blog/${slug}`,
        lastModified,
        changeFrequency: isNewsOrKhutbah ? 'daily' : 'weekly',
        priority: isNewsOrKhutbah ? 0.9 : 0.85,
      });
    }
  } catch (err) {
    console.warn(
      'Dynamic sitemap blogPosts fetch skipped:',
      err instanceof Error ? err.message : 'unknown error'
    );
  }

  const curatedEntries: MetadataRoute.Sitemap = CURATED_BLOG_POSTS.filter(
    (post) => !seenSlugs.has(post.slug)
  ).map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.85,
  }));

  return [...staticEntries, ...dynamicBlogEntries, ...curatedEntries];
}
