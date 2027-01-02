import { NextRequest } from 'next/server';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  apiError,
  apiJson,
  authenticateContentApiRequest,
  writeAuditLog,
} from '@/lib/content-api-auth';
import {
  DAILY_CONTENT_TYPES,
  type DailyContentApiType,
  isValidFirestoreDocId,
  normalizeDailyContentType,
  parseDailyPublishDate,
  resolveOptionalImageInput,
  sanitizePlainTextField,
  updateDailyContentSchema,
} from '@/lib/content-api-types';
import {
  DAILY_CONTENT_COLLECTION,
  mapDailyDocToDTO,
  revalidateEditorialRoutes,
} from '@/lib/content-api-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function resolveDailyType(value: string): DailyContentApiType | null {
  return normalizeDailyContentType(value) ?? null;
}

export async function GET(
  req: NextRequest,
  { params }: { params: { type: string; id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'daily:read');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  const type = resolveDailyType(params.type);
  if (!type) {
    return apiError(
      'INVALID_TYPE',
      `Daily content type must be one of: ${DAILY_CONTENT_TYPES.join(', ')}.`,
      400,
      undefined,
      authResult.rateLimit
    );
  }
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid daily content ID format.', 400, undefined, authResult.rateLimit);
  }

  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection(DAILY_CONTENT_COLLECTION)
      .doc(type)
      .collection('items')
      .doc(id)
      .get();

    if (!snap.exists) {
      return apiError('NOT_FOUND', 'Daily content item not found.', 404, undefined, authResult.rateLimit);
    }

    const dto = mapDailyDocToDTO(type, snap);
    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('GET /api/content/daily/[type]/[id] failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to fetch daily content item.', 500, undefined, authResult.rateLimit);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { type: string; id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'daily:write');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  const type = resolveDailyType(params.type);
  if (!type) {
    return apiError(
      'INVALID_TYPE',
      `Daily content type must be one of: ${DAILY_CONTENT_TYPES.join(', ')}.`,
      400,
      undefined,
      authResult.rateLimit
    );
  }
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid daily content ID format.', 400, undefined, authResult.rateLimit);
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON.', 400, undefined, authResult.rateLimit);
  }

  const parsed = updateDailyContentSchema.safeParse(rawBody);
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
    return apiError(
      'VALIDATION_ERROR',
      'At least one field must be provided to update.',
      400,
      undefined,
      authResult.rateLimit
    );
  }

  try {
    const db = getAdminFirestore();
    const docRef = db
      .collection(DAILY_CONTENT_COLLECTION)
      .doc(type)
      .collection('items')
      .doc(id);

    const existing = await docRef.get();
    if (!existing.exists) {
      return apiError('NOT_FOUND', 'Daily content item not found.', 404, undefined, authResult.rateLimit);
    }

    const updates: Record<string, unknown> = {
      updatedAt: Timestamp.now(),
    };

    if (input.publish_date !== undefined) {
      const { date } = parseDailyPublishDate(input.publish_date);
      updates.publishDate = Timestamp.fromDate(date);
    }

    const fieldLimits: Array<[keyof typeof input, number]> = [
      ['arabic', 6000],
      ['text_de', 6000],
      ['text_en', 6000],
      ['surah_de', 200],
      ['surah_en', 200],
      ['reference', 300],
      ['author_de', 200],
      ['author_en', 200],
      ['title_de', 300],
      ['title_en', 300],
      ['content_de', 12000],
      ['content_en', 12000],
      ['source_de', 300],
      ['source_en', 300],
    ];

    for (const [key, maxLen] of fieldLimits) {
      const val = input[key];
      if (val === undefined) continue;
      if (val === null || val === '') {
        updates[key] = FieldValue.delete();
      } else if (typeof val === 'string') {
        const cleaned = sanitizePlainTextField(val, maxLen);
        updates[key] = cleaned.length > 0 ? cleaned : FieldValue.delete();
      }
    }

    const resolvedImg = resolveOptionalImageInput(input);
    if (resolvedImg.provided) {
      if (resolvedImg.value) {
        updates.imageUrl = resolvedImg.value;
        updates.coverImageUrl = resolvedImg.value;
      } else {
        updates.imageUrl = FieldValue.delete();
        updates.coverImageUrl = FieldValue.delete();
      }
    }

    if (input.image_alt !== undefined) {
      if (input.image_alt === null || input.image_alt === '') {
        updates.imageAlt = FieldValue.delete();
      } else {
        const cleanedAlt = sanitizePlainTextField(input.image_alt, 300);
        updates.imageAlt = cleanedAlt.length > 0 ? cleanedAlt : FieldValue.delete();
      }
    }

    await docRef.update(updates);
    const updatedSnap = await docRef.get();
    const dto = mapDailyDocToDTO(type, updatedSnap);

    revalidateEditorialRoutes(type);

    void writeAuditLog({
      action: 'daily.update',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'PATCH',
      path: `/api/content/daily/${type}/${id}`,
      resourceType: `daily:${type}`,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('PATCH /api/content/daily/[type]/[id] failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to update daily content item.', 500, undefined, authResult.rateLimit);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { type: string; id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'daily:write');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  const type = resolveDailyType(params.type);
  if (!type) {
    return apiError(
      'INVALID_TYPE',
      `Daily content type must be one of: ${DAILY_CONTENT_TYPES.join(', ')}.`,
      400,
      undefined,
      authResult.rateLimit
    );
  }
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid daily content ID format.', 400, undefined, authResult.rateLimit);
  }

  try {
    const db = getAdminFirestore();
    const docRef = db
      .collection(DAILY_CONTENT_COLLECTION)
      .doc(type)
      .collection('items')
      .doc(id);

    const existing = await docRef.get();
    if (!existing.exists) {
      return apiError('NOT_FOUND', 'Daily content item not found.', 404, undefined, authResult.rateLimit);
    }

    await docRef.delete();
    revalidateEditorialRoutes(type);

    void writeAuditLog({
      action: 'daily.delete',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'DELETE',
      path: `/api/content/daily/${type}/${id}`,
      resourceType: `daily:${type}`,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ deleted: true, type, id }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('DELETE /api/content/daily/[type]/[id] failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to delete daily content item.', 500, undefined, authResult.rateLimit);
  }
}
