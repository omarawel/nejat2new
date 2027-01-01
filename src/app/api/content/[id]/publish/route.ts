import { NextRequest } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  apiError,
  apiJson,
  authenticateContentApiRequest,
  writeAuditLog,
} from '@/lib/content-api-auth';
import { isValidFirestoreDocId } from '@/lib/content-api-types';
import {
  EDITORIAL_COLLECTION,
  mapFirestoreDocToContentDTO,
  revalidateEditorialRoutes,
  syncPublishedKhutbahToWeeklyHighlight,
} from '@/lib/content-api-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const authResult = await authenticateContentApiRequest(req, 'content:publish');
  if (!authResult.ok) return authResult.response;

  const { id } = params;
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid content ID format.', 400, undefined, authResult.rateLimit);
  }

  let optionalPublishedAt: Timestamp | null = null;
  try {
    const text = await req.text();
    if (text.trim()) {
      const body = JSON.parse(text) as { published_at?: unknown };
      if (typeof body.published_at === 'string' && body.published_at.trim()) {
        const ms = Date.parse(body.published_at);
        if (Number.isNaN(ms)) {
          return apiError('VALIDATION_ERROR', 'published_at must be a valid ISO 8601 date.', 422, undefined, authResult.rateLimit);
        }
        optionalPublishedAt = Timestamp.fromDate(new Date(ms));
      }
    }
  } catch {
    return apiError('INVALID_JSON', 'Optional request body must be valid JSON.', 400, undefined, authResult.rateLimit);
  }

  try {
    const db = getAdminFirestore();
    const docRef = db.collection(EDITORIAL_COLLECTION).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return apiError('NOT_FOUND', 'Content item not found.', 404, undefined, authResult.rateLimit);
    }

    const existing = snap.data() || {};
    const now = Timestamp.now();
    await docRef.update({
      status: 'published',
      isPublished: true,
      publishedAt: optionalPublishedAt || existing.publishedAt || now,
      updatedAt: now,
    });

    const updatedSnap = await docRef.get();
    const dto = mapFirestoreDocToContentDTO(updatedSnap);

    if (dto.type === 'khutbah') {
      await syncPublishedKhutbahToWeeklyHighlight(dto);
    }
    revalidateEditorialRoutes(dto.type, dto.slug);

    void writeAuditLog({
      action: 'content.publish',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'POST',
      path: `/api/content/${id}/publish`,
      resourceType: dto.type,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('POST /api/content/[id]/publish failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to publish content item.', 500, undefined, authResult.rateLimit);
  }
}
