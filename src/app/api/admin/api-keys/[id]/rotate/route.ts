import { NextRequest } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  API_KEYS_COLLECTION,
  apiError,
  apiJson,
  generateApiKeyPair,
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
    const oldRef = db.collection(API_KEYS_COLLECTION).doc(id);
    const oldSnap = await oldRef.get();
    if (!oldSnap.exists) {
      return apiError('NOT_FOUND', 'API key not found.', 404);
    }

    const oldData = oldSnap.data() || {};
    const { rawKey, keyHash, prefix } = generateApiKeyPair();
    const now = Timestamp.now();
    const newRef = db.collection(API_KEYS_COLLECTION).doc();
    const scopes = Array.isArray(oldData.scopes)
      ? oldData.scopes
      : ['content:read', 'content:write', 'content:publish', 'media:write'];

    // Atomically revoke old key and create rotated replacement key
    const batch = db.batch();
    batch.update(oldRef, {
      status: 'revoked',
      revokedAt: now,
    });
    batch.set(newRef, {
      name: String(oldData.name || 'Rotated Key'),
      prefix,
      keyHash,
      scopes,
      status: 'active',
      expiresAt: oldData.expiresAt || null,
      lastUsedAt: null,
      requestCount: 0,
      createdAt: now,
      createdBy: admin.email || admin.uid,
      revokedAt: null,
      rotatedFromId: id,
    });
    await batch.commit();

    void writeAuditLog({
      action: 'key.rotate',
      actorType: 'admin',
      actorId: admin.uid,
      keyId: newRef.id,
      keyName: String(oldData.name || ''),
      method: 'POST',
      path: `/api/admin/api-keys/${id}/rotate`,
      resourceType: 'api_key',
      resourceId: newRef.id,
      statusCode: 201,
      ipHash: getClientIpHash(req),
      note: `Rotated from ${id}`,
    });

    const expIso =
      oldData.expiresAt && typeof oldData.expiresAt.toDate === 'function'
        ? oldData.expiresAt.toDate().toISOString()
        : null;

    return apiJson(
      {
        data: {
          id: newRef.id,
          name: String(oldData.name || 'Rotated Key'),
          prefix,
          scopes,
          status: 'active',
          expires_at: expIso,
          created_at: now.toDate().toISOString(),
          rotated_from_id: id,
          // Shown ONCE only
          api_key: rawKey,
        },
      },
      201
    );
  } catch (err) {
    console.error('POST /api/admin/api-keys/[id]/rotate failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to rotate API key.', 500);
  }
}
