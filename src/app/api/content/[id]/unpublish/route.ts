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

  try {
    const db = getAdminFirestore();
    const docRef = db.collection(EDITORIAL_COLLECTION).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return apiError('NOT_FOUND', 'Content item not found.', 404, undefined, authResult.rateLimit);
    }

    await docRef.update({
      status: 'draft',
      isPublished: false,
      updatedAt: Timestamp.now(),
    });

    const updatedSnap = await docRef.get();
    const dto = mapFirestoreDocToContentDTO(updatedSnap);

    void writeAuditLog({
      action: 'content.unpublish',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'POST',
      path: `/api/content/${id}/unpublish`,
      resourceType: dto.type,
      resourceId: id,
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('POST /api/content/[id]/unpublish failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to unpublish content item.', 500, undefined, authResult.rateLimit);
  }
}
