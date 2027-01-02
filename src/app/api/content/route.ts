import { NextRequest } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  apiError,
  apiJson,
  authenticateContentApiRequest,
  writeAuditLog,
} from '@/lib/content-api-auth';
import {
  createContentSchema,
  detectBodyFormat,
  listContentQuerySchema,
  resolveOptionalImageInput,
  sanitizeContentBody,
  sanitizePlainTextField,
  sanitizeTagsOrSources,
  stripToPlainText,
} from '@/lib/content-api-types';
import {
  EDITORIAL_COLLECTION,
  ensureUniqueSlug,
  mapFirestoreDocToContentDTO,
  revalidateEditorialRoutes,
  syncPublishedKhutbahToWeeklyHighlight,
} from '@/lib/content-api-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authResult = await authenticateContentApiRequest(req, 'content:read');
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(req.url);
  const parsed = listContentQuerySchema.safeParse({
    type: searchParams.get('type') || undefined,
    status: searchParams.get('status') || undefined,
    category: searchParams.get('category') || undefined,
    language: searchParams.get('language') || undefined,
    translation_group_id: searchParams.get('translation_group_id') || undefined,
    slug: searchParams.get('slug') || undefined,
    search: searchParams.get('search') || undefined,
    page: searchParams.get('page') || undefined,
    limit: searchParams.get('limit') || undefined,
  });

  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid query parameters.',
      400,
      parsed.error.flatten().fieldErrors,
      authResult.rateLimit
    );
  }

  const filters = parsed.data;

  try {
    const db = getAdminFirestore();
    const snap = await db.collection(EDITORIAL_COLLECTION).limit(500).get();
    let items = snap.docs.map((doc) => mapFirestoreDocToContentDTO(doc));

    if (filters.type) {
      items = items.filter((i) => i.type === filters.type);
    }
    if (filters.status) {
      items = items.filter((i) => i.status === filters.status);
    }
    if (filters.language) {
      items = items.filter((i) => i.language === filters.language);
    }
    if (filters.category) {
      const targetCat = filters.category.toLowerCase();
      items = items.filter((i) => (i.category || '').toLowerCase() === targetCat);
    }
    if (filters.translation_group_id) {
      items = items.filter((i) => i.translation_group_id === filters.translation_group_id);
    }
    if (filters.slug) {
      const targetSlug = filters.slug.toLowerCase();
      items = items.filter((i) => i.slug.toLowerCase() === targetSlug);
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      items = items.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.excerpt.toLowerCase().includes(q) ||
          i.body.toLowerCase().includes(q) ||
          i.slug.toLowerCase().includes(q) ||
          (i.category || '').toLowerCase().includes(q) ||
          i.tags.some((t) => t.toLowerCase().includes(q))
      );
    }

    items.sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / filters.limit));
    const start = (filters.page - 1) * filters.limit;
    const paginated = items.slice(start, start + filters.limit);

    void writeAuditLog({
      action: 'content.list',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'GET',
      path: '/api/content',
      resourceType: 'content',
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson(
      {
        data: paginated,
        pagination: {
          page: filters.page,
          limit: filters.limit,
          total,
          total_pages: totalPages,
          has_next: filters.page < totalPages,
          has_prev: filters.page > 1,
        },
      },
      200,
      authResult.rateLimit
    );
  } catch (err) {
    console.error('GET /api/content failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to list content items.', 500, undefined, authResult.rateLimit);
  }
}

export async function POST(req: NextRequest) {
  const authResult = await authenticateContentApiRequest(req, 'content:write');
  if (!authResult.ok) return authResult.response;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON.', 400, undefined, authResult.rateLimit);
  }

  const parsed = createContentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid content payload.',
      422,
      parsed.error.flatten().fieldErrors,
      authResult.rateLimit
    );
  }

  const input = parsed.data;

  // Publishing on creation requires content:publish scope
  if (input.status === 'published' && !authResult.apiKey.scopes.includes('content:publish')) {
    return apiError(
      'FORBIDDEN_SCOPE',
      'Publishing immediately requires the content:publish scope.',
      403,
      undefined,
      authResult.rateLimit
    );
  }

  try {
    const bodyFormat = detectBodyFormat(input.body, input.body_format);
    const sanitizedBody = sanitizeContentBody(input.body, bodyFormat);
    if (!sanitizedBody) {
      return apiError(
        'VALIDATION_ERROR',
        'body cannot be empty after sanitization.',
        422,
        undefined,
        authResult.rateLimit
      );
    }

    const slug = await ensureUniqueSlug(input.slug, input.title);
    const tags = sanitizeTagsOrSources(input.tags, 20, 60);
    const sources = sanitizeTagsOrSources(input.sources, 30, 300);
    const resolvedImg = resolveOptionalImageInput(input);
    const coverImage = resolvedImg.value;
    const imageAlt =
      typeof input.image_alt === 'string' && input.image_alt.trim().length > 0
        ? sanitizePlainTextField(input.image_alt, 300)
        : null;
    const excerpt = input.excerpt || stripToPlainText(sanitizedBody, 220);
    const now = Timestamp.now();
    const isPublished = input.status === 'published';

    let publishedAt: Timestamp | null = null;
    if (input.published_at && input.published_at.length > 0) {
      publishedAt = Timestamp.fromDate(new Date(input.published_at));
    } else if (isPublished) {
      publishedAt = now;
    }

    const author = input.author || authResult.apiKey.name || 'Nejat Pro Redaktion';

    const docData = {
      type: input.type,
      title: input.title,
      slug,
      excerpt,
      content: sanitizedBody,
      body: sanitizedBody,
      bodyFormat,
      coverImageUrl: coverImage,
      imageUrl: coverImage || '',
      imageAlt,
      category: input.category && input.category.length > 0 ? input.category : null,
      tags,
      language: input.language,
      translationGroupId:
        input.translation_group_id && input.translation_group_id.length > 0
          ? input.translation_group_id
          : null,
      status: input.status,
      isPublished,
      seoTitle: input.seo_title && input.seo_title.length > 0 ? input.seo_title : null,
      metaDescription:
        input.meta_description && input.meta_description.length > 0
          ? input.meta_description
          : null,
      sources,
      author,
      speaker: input.speaker && input.speaker.length > 0 ? input.speaker : null,
      publishedAt,
      createdAt: now,
      updatedAt: now,
      createdByApiKeyId: authResult.apiKey.id,
      createdBySource: 'api' as const,
    };

    const db = getAdminFirestore();
    const docRef = await db.collection(EDITORIAL_COLLECTION).add(docData);
    const dto = mapFirestoreDocToContentDTO({
      id: docRef.id,
      data: () => docData,
    });

    if (dto.type === 'khutbah' && dto.status === 'published') {
      await syncPublishedKhutbahToWeeklyHighlight(dto);
    }
    if (dto.status === 'published') {
      revalidateEditorialRoutes(dto.type, dto.slug);
    }

    void writeAuditLog({
      action: 'content.create',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'POST',
      path: '/api/content',
      resourceType: dto.type,
      resourceId: dto.id,
      statusCode: 201,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 201, authResult.rateLimit);
  } catch (err) {
    console.error('POST /api/content failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to create content item.', 500, undefined, authResult.rateLimit);
  }
}
