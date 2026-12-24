import { Timestamp, type DocumentData, type DocumentSnapshot } from 'firebase-admin/firestore';
import { getAdminFirestore } from './firebase-admin';
import {
  type BodyFormat,
  type ContentItemDTO,
  type ContentLanguage,
  type ContentStatus,
  type ContentType,
  CONTENT_LANGUAGES,
  CONTENT_STATUSES,
  CONTENT_TYPES,
  slugifyTitle,
  stripToPlainText,
} from './content-api-types';

export const EDITORIAL_COLLECTION = 'blogPosts';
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
