import { NextRequest } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  API_KEYS_COLLECTION,
  apiError,
  apiJson,
  getClientIpHash,
  verifyAdminRequest,
  writeAuditLog,
} from '@/lib/content-api-auth';
import { isValidFirestoreDocId } from '@/lib/content-api-types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await verifyAdminRequest(req);
  if (!admin.ok) return admin.response;

  const { id } = params;
  if (!isValidFirestoreDocId(id)) {
    return apiError('INVALID_ID', 'Invalid key ID.', 400);
  }

  try {
    const db = getAdminFirestore();
    const docRef = db.collection(API_KEYS_COLLECTION).doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return apiError('NOT_FOUND', 'API key not found.', 404);
    }

    const name = String(snap.data()?.name || '');
    await docRef.update({
      status: 'revoked',
      revokedAt: Timestamp.now(),
    });

    void writeAuditLog({
      action: 'key.revoke',
      actorType: 'admin',
      actorId: admin.uid,
      keyId: id,
      keyName: name,
      method: 'POST',
      path: `/api/admin/api-keys/${id}/revoke`,
      resourceType: 'api_key',
      resourceId: id,
      statusCode: 200,
      ipHash: getClientIpHash(req),
    });

    return apiJson({ revoked: true, id });
  } catch (err) {
    console.error('POST /api/admin/api-keys/[id]/revoke failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to revoke API key.', 500);
  }
}
