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
  detectBodyFormat,
  isValidFirestoreDocId,
  resolveOptionalImageInput,
  sanitizeContentBody,
  sanitizePlainTextField,
  sanitizeTagsOrSources,
  updateContentSchema,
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

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'content:read');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid content ID format.', 400, undefined, authResult.rateLimit);
  }

  try {
    const db = getAdminFirestore();
    const docSnap = await db.collection(EDITORIAL_COLLECTION).doc(id).get();
    if (!docSnap.exists) {
      return apiError('NOT_FOUND', 'Content item not found.', 404, undefined, authResult.rateLimit);
    }

    const dto = mapFirestoreDocToContentDTO(docSnap);
    void writeAuditLog({
      action: 'content.read',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'GET',
      path: `/api/content/${id}`,
      resourceType: dto.type,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('GET /api/content/[id] failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to retrieve content item.', 500, undefined, authResult.rateLimit);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'content:write');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid content ID format.', 400, undefined, authResult.rateLimit);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON.', 400, undefined, authResult.rateLimit);
  }

  const parsed = updateContentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid update payload.',
      422,
      parsed.error.flatten().fieldErrors,
      authResult.rateLimit
    );
  }

  const input = parsed.data;
  if (Object.keys(input).length === 0) {
    return apiError('VALIDATION_ERROR', 'At least one field must be provided to update.', 400, undefined, authResult.rateLimit);
  }

  if (input.status === 'published' && !authResult.apiKey.scopes.includes('content:publish')) {
    return apiError(
      'FORBIDDEN_SCOPE',
      'Publishing requires the content:publish scope.',
      403,
      undefined,
      authResult.rateLimit
    );
  }

  try {
    const db = getAdminFirestore();
    const docRef = db.collection(EDITORIAL_COLLECTION).doc(id);
    const existingSnap = await docRef.get();
    if (!existingSnap.exists) {
      return apiError('NOT_FOUND', 'Content item not found.', 404, undefined, authResult.rateLimit);
    }

    const existing = existingSnap.data() || {};
    const updates: Record<string, unknown> = {
      updatedAt: Timestamp.now(),
    };

    if (input.type !== undefined) updates.type = input.type;
    if (input.title !== undefined) updates.title = input.title;
    if (input.slug !== undefined) {
      updates.slug = await ensureUniqueSlug(input.slug, input.title || String(existing.title || 'post'), id);
    }
    if (input.excerpt !== undefined) updates.excerpt = input.excerpt;

    if (input.body !== undefined) {
      const format = detectBodyFormat(
        input.body,
        input.body_format || (existing.bodyFormat === 'html' ? 'html' : undefined)
      );
      const cleanBody = sanitizeContentBody(input.body, format);
      if (!cleanBody) {
        return apiError('VALIDATION_ERROR', 'body cannot be empty after sanitization.', 422, undefined, authResult.rateLimit);
      }
      updates.body = cleanBody;
      updates.content = cleanBody;
      updates.bodyFormat = format;
    } else if (input.body_format !== undefined) {
      updates.bodyFormat = input.body_format;
    }

    const resolvedImg = resolveOptionalImageInput(input);
    if (resolvedImg.provided) {
      updates.coverImageUrl = resolvedImg.value;
      updates.imageUrl = resolvedImg.value || '';
    }
    if (input.image_alt !== undefined) {
      const cleanedAlt =
        typeof input.image_alt === 'string' && input.image_alt.trim().length > 0
          ? sanitizePlainTextField(input.image_alt, 300)
          : null;
      updates.imageAlt = cleanedAlt && cleanedAlt.length > 0 ? cleanedAlt : null;
    }
    if (input.category !== undefined) {
      updates.category = input.category && input.category.length > 0 ? input.category : null;
    }
    if (input.tags !== undefined) {
      updates.tags = sanitizeTagsOrSources(input.tags, 20, 60);
    }
    if (input.language !== undefined) {
      updates.language = input.language;
    }
    if (input.translation_group_id !== undefined) {
      updates.translationGroupId =
        input.translation_group_id && input.translation_group_id.length > 0
          ? input.translation_group_id
          : null;
    }
    if (input.seo_title !== undefined) {
      updates.seoTitle = input.seo_title && input.seo_title.length > 0 ? input.seo_title : null;
    }
    if (input.meta_description !== undefined) {
      updates.metaDescription =
        input.meta_description && input.meta_description.length > 0
          ? input.meta_description
          : null;
    }
    if (input.sources !== undefined) {
      updates.sources = sanitizeTagsOrSources(input.sources, 30, 300);
    }
    if (input.author !== undefined) {
      updates.author = input.author;
    }
    if (input.speaker !== undefined) {
      updates.speaker = input.speaker && input.speaker.length > 0 ? input.speaker : null;
    }
    if (input.status !== undefined) {
      updates.status = input.status;
      updates.isPublished = input.status === 'published';
      if (input.status === 'published' && !existing.publishedAt && !input.published_at) {
        updates.publishedAt = Timestamp.now();
      }
    }
    if (input.published_at !== undefined) {
      updates.publishedAt =
        input.published_at && input.published_at.length > 0
          ? Timestamp.fromDate(new Date(input.published_at))
          : null;
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();
    const dto = mapFirestoreDocToContentDTO(updatedSnap);

    if (dto.type === 'khutbah' && dto.status === 'published') {
      await syncPublishedKhutbahToWeeklyHighlight(dto);
    }
    revalidateEditorialRoutes(dto.type, dto.slug);

    void writeAuditLog({
      action: 'content.update',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'PATCH',
      path: `/api/content/${id}`,
      resourceType: dto.type,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('PATCH /api/content/[id] failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to update content item.', 500, undefined, authResult.rateLimit);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'content:write');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid content ID format.', 400, undefined, authResult.rateLimit);
  }

  try {
    const db = getAdminFirestore();
    const docRef = db.collection(EDITORIAL_COLLECTION).doc(id);
    const existingSnap = await docRef.get();
    if (!existingSnap.exists) {
      return apiError('NOT_FOUND', 'Content item not found.', 404, undefined, authResult.rateLimit);
    }

    const dto = mapFirestoreDocToContentDTO(existingSnap);
    await docRef.delete();
    revalidateEditorialRoutes(dto.type, dto.slug);

    void writeAuditLog({
      action: 'content.delete',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'DELETE',
      path: `/api/content/${id}`,
      resourceType: dto.type,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ deleted: true, id }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('DELETE /api/content/[id] failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to delete content item.', 500, undefined, authResult.rateLimit);
  }
}
