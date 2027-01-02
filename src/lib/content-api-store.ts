import { Timestamp, type DocumentData, type DocumentSnapshot } from 'firebase-admin/firestore';
import { revalidatePath } from 'next/cache';
import { getAdminFirestore } from './firebase-admin';
import {
  type BodyFormat,
  type ContentItemDTO,
  type ContentLanguage,
  type ContentStatus,
  type ContentType,
  type DailyContentApiType,
  type DailyContentItemDTO,
  type WeeklyKhutbahDTO,
  CONTENT_LANGUAGES,
  CONTENT_STATUSES,
  CONTENT_TYPES,
  slugifyTitle,
  stripToPlainText,
} from './content-api-types';

export const EDITORIAL_COLLECTION = 'blogPosts';
export const DAILY_CONTENT_COLLECTION = 'dailyContent';
export const WEEKLY_KHUTBAH_DOC_PATH = 'siteContent/weeklyKhutbah';
const SITE_URL = 'https://www.nejatpro.com';

function timestampToIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === 'string') {
    return Number.isNaN(Date.parse(value)) ? null : new Date(value).toISOString();
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value) {
    const fn = (value as { toDate?: () => Date }).toDate;
    if (typeof fn === 'function') {
      try {
        return fn.call(value).toISOString();
      } catch {
        return null;
      }
    }
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  return null;
}

function normalizeType(val: unknown): ContentType {
  return typeof val === 'string' && (CONTENT_TYPES as readonly string[]).includes(val)
    ? (val as ContentType)
    : 'blog';
}

function normalizeLanguage(val: unknown): ContentLanguage {
  return typeof val === 'string' && (CONTENT_LANGUAGES as readonly string[]).includes(val)
    ? (val as ContentLanguage)
    : 'de';
}

function normalizeStatus(data: DocumentData): ContentStatus {
  if (
    typeof data.status === 'string' &&
    (CONTENT_STATUSES as readonly string[]).includes(data.status)
  ) {
    return data.status as ContentStatus;
  }
  return data.isPublished === true ? 'published' : 'draft';
}

export function mapFirestoreDocToContentDTO(
  snap: DocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData | undefined }
): ContentItemDTO {
  const data = snap.data() || {};
  const status = normalizeStatus(data);
  const type = normalizeType(data.type);
  const slug = String(data.slug || snap.id);
  const body = String(data.body ?? data.content ?? '');
  const bodyFormat: BodyFormat = data.bodyFormat === 'html' ? 'html' : 'markdown';
  const createdIso = timestampToIso(data.createdAt) || new Date(0).toISOString();
  const updatedIso = timestampToIso(data.updatedAt) || createdIso;
  const publishedIso =
    timestampToIso(data.publishedAt) || (status === 'published' ? createdIso : null);
  const coverImage =
    typeof data.coverImageUrl === 'string' && data.coverImageUrl
      ? data.coverImageUrl
      : typeof data.imageUrl === 'string' && data.imageUrl
        ? data.imageUrl
        : null;

  const imageAlt =
    typeof data.imageAlt === 'string' && data.imageAlt.trim().length > 0
      ? data.imageAlt.trim()
      : null;

  return {
    id: snap.id,
    type,
    title: String(data.title || ''),
    slug,
    excerpt:
      typeof data.excerpt === 'string' && data.excerpt.trim()
        ? data.excerpt
        : stripToPlainText(body, 200),
    body,
    body_format: bodyFormat,
    cover_image_url: coverImage,
    image_url: coverImage,
    image_alt: imageAlt,
    category: typeof data.category === 'string' && data.category ? data.category : null,
    tags: Array.isArray(data.tags)
      ? data.tags.filter((t): t is string => typeof t === 'string')
      : [],
    language: normalizeLanguage(data.language),
    translation_group_id:
      typeof data.translationGroupId === 'string' && data.translationGroupId
        ? data.translationGroupId
        : null,
    status,
    seo_title: typeof data.seoTitle === 'string' && data.seoTitle ? data.seoTitle : null,
    meta_description:
      typeof data.metaDescription === 'string' && data.metaDescription
        ? data.metaDescription
        : null,
    sources: Array.isArray(data.sources)
      ? data.sources.filter((s): s is string => typeof s === 'string')
      : [],
    author: typeof data.author === 'string' && data.author ? data.author : 'Nejat Pro Redaktion',
    speaker: typeof data.speaker === 'string' && data.speaker ? data.speaker : null,
    published_at: publishedIso,
    created_at: createdIso,
    updated_at: updatedIso,
    public_url:
      type === 'khutbah'
        ? `${SITE_URL}/blog/${slug}`
        : `${SITE_URL}/blog/${slug}`,
  };
}

export async function ensureUniqueSlug(
  requestedSlug: string | undefined,
  title: string,
  excludeDocId?: string
): Promise<string> {
  const db = getAdminFirestore();
  const baseSlug = requestedSlug ? slugifyTitle(requestedSlug) : slugifyTitle(title);

  // Check collisions in existing blogPosts collection
  let candidate = baseSlug;
  for (let attempt = 0; attempt < 20; attempt++) {
    const snap = await db
      .collection(EDITORIAL_COLLECTION)
      .where('slug', '==', candidate)
      .limit(2)
      .get();

    const collision = snap.docs.find((d) => d.id !== excludeDocId);
    if (!collision) {
      return candidate;
    }
    candidate = `${baseSlug}-${attempt + 2}`;
  }
  return `${baseSlug}-${Date.now().toString(36)}`;
}

/**
 * Optionally mirrors a newly published khutbah into the existing
 * siteContent/weeklyKhutbah document so /khutbah-of-the-week updates automatically.
 */
export async function syncPublishedKhutbahToWeeklyHighlight(item: ContentItemDTO): Promise<void> {
  if (item.type !== 'khutbah' || item.status !== 'published') return;
  try {
    const db = getAdminFirestore();
    const bulletMatches = item.body
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => /^[-*•]\s+/.test(line) || /^\d+\.\s+/.test(line))
      .map((line) => line.replace(/^([-*•]|\d+\.)\s+/, '').trim())
      .filter(Boolean)
      .slice(0, 8);

    const summary = item.excerpt || stripToPlainText(item.body, 400);
    const points =
      bulletMatches.length > 0
        ? bulletMatches
        : [stripToPlainText(item.body, 220)];

    const dateLabel = item.published_at
      ? item.published_at.slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    await db
      .collection('siteContent')
      .doc('weeklyKhutbah')
      .set(
        {
          title: item.title,
          speaker: item.speaker || item.author || 'Nejat Pro Redaktion',
          date: dateLabel,
          summary,
          points,
          ...(item.cover_image_url
            ? {
                imageUrl: item.cover_image_url,
                coverImageUrl: item.cover_image_url,
              }
            : {}),
          ...(item.image_alt ? { imageAlt: item.image_alt } : {}),
          sourcePostId: item.id,
          sourcePostSlug: item.slug,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
  } catch (err) {
    console.warn(
      'Weekly Khutbah highlight sync skipped:',
      err instanceof Error ? err.message : 'unknown error'
    );
  }
}

export function getDailyPublicUrl(type: DailyContentApiType): string {
  switch (type) {
    case 'hadith':
      return `${SITE_URL}/hadith-of-the-day`;
    case 'verse':
      return `${SITE_URL}/verse-of-the-day`;
    case 'prophet-post':
      return `${SITE_URL}/prophet-post-of-the-day`;
    case 'quote':
      return `${SITE_URL}/islamic-quotes`;
    case 'ramadan-verse':
    case 'ramadan-hadith':
      return `${SITE_URL}/ramadan-fasting`;
  }
}

export function mapDailyDocToDTO(
  type: DailyContentApiType,
  snap: DocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData | undefined }
): DailyContentItemDTO {
  const data = snap.data() || {};
  const publishIso = timestampToIso(data.publishDate) || new Date().toISOString();
  const createdIso = timestampToIso(data.createdAt) || publishIso;
  const updatedIso = timestampToIso(data.updatedAt) || createdIso;

  const optStr = (v: unknown): string | null =>
    typeof v === 'string' && v.trim().length > 0 ? v : null;

  const image = optStr(data.coverImageUrl) || optStr(data.imageUrl);

  return {
    id: snap.id,
    type,
    publish_date: publishIso.slice(0, 10),
    publish_at: publishIso,
    arabic: optStr(data.arabic),
    text_de: String(data.text_de || data.content_de || ''),
    text_en: String(data.text_en || data.content_en || ''),
    surah_de: optStr(data.surah_de),
    surah_en: optStr(data.surah_en),
    reference: optStr(data.reference),
    author_de: optStr(data.author_de),
    author_en: optStr(data.author_en),
    title_de: optStr(data.title_de),
    title_en: optStr(data.title_en),
    content_de: optStr(data.content_de),
    content_en: optStr(data.content_en),
    source_de: optStr(data.source_de),
    source_en: optStr(data.source_en),
    image_url: image,
    cover_image_url: image,
    image_alt: optStr(data.imageAlt),
    created_at: createdIso,
    updated_at: updatedIso,
    public_url: getDailyPublicUrl(type),
  };
}

export function mapWeeklyKhutbahDocToDTO(data: DocumentData | undefined): WeeklyKhutbahDTO | null {
  if (!data) return null;
  const image =
    typeof data.coverImageUrl === 'string' && data.coverImageUrl.trim().length > 0
      ? data.coverImageUrl.trim()
      : typeof data.imageUrl === 'string' && data.imageUrl.trim().length > 0
        ? data.imageUrl.trim()
        : null;
  const imageAlt =
    typeof data.imageAlt === 'string' && data.imageAlt.trim().length > 0
      ? data.imageAlt.trim()
      : null;

  return {
    title: String(data.title || ''),
    speaker: String(data.speaker || ''),
    date: String(data.date || ''),
    summary: String(data.summary || ''),
    points: Array.isArray(data.points)
      ? data.points.filter((p): p is string => typeof p === 'string')
      : [],
    video_url: typeof data.videoUrl === 'string' && data.videoUrl ? data.videoUrl : null,
    image_url: image,
    cover_image_url: image,
    image_alt: imageAlt,
    source_post_id:
      typeof data.sourcePostId === 'string' && data.sourcePostId ? data.sourcePostId : null,
    source_post_slug:
      typeof data.sourcePostSlug === 'string' && data.sourcePostSlug ? data.sourcePostSlug : null,
    updated_at: timestampToIso(data.updatedAt),
    public_url: `${SITE_URL}/khutbah-of-the-week`,
  };
}

export function revalidateEditorialRoutes(type?: string, slug?: string): void {
  const paths = new Set<string>(['/sitemap.xml']);
  if (!type || type === 'blog' || type === 'news' || type === 'faq' || type === 'khutbah') {
    paths.add('/blog');
    if (slug) paths.add(`/blog/${slug}`);
  }
  if (type === 'khutbah' || type === 'khutbah-weekly') {
    paths.add('/khutbah-of-the-week');
  }
  if (type === 'hadith') paths.add('/hadith-of-the-day');
  if (type === 'verse') paths.add('/verse-of-the-day');
  if (type === 'prophet-post') paths.add('/prophet-post-of-the-day');
  if (type === 'quote') paths.add('/islamic-quotes');
  if (type === 'ramadan-verse' || type === 'ramadan-hadith') paths.add('/ramadan-fasting');

  for (const path of paths) {
    try {
      revalidatePath(path);
    } catch {
      // Safe no-op outside Next.js request lifecycle (e.g., unit tests)
    }
  }
}

