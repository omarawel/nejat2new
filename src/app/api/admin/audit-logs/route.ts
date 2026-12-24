import { NextRequest } from 'next/server';
import { getAdminFirestore } from '@/lib/firebase-admin';
import {
  API_AUDIT_COLLECTION,
  apiError,
  apiJson,
  verifyAdminRequest,
} from '@/lib/content-api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function toIso(val: unknown): string | null {
  if (!val || typeof val !== 'object') return null;
  const fn = (val as { toDate?: () => Date }).toDate;
  if (typeof fn === 'function') {
    try {
      return fn.call(val).toISOString();
    } catch {
      return null;
    }
  }
  return null;
}

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin.ok) return admin.response;

  const { searchParams } = new URL(req.url);
  const rawLimit = Number(searchParams.get('limit') || '50');
  const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, Math.floor(rawLimit))) : 50;

  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection(API_AUDIT_COLLECTION)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    const logs = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        action: String(data.action || ''),
        actor_type: String(data.actorType || ''),
        key_id: data.keyId || null,
        key_name: data.keyName || null,
        method: String(data.method || ''),
        path: String(data.path || ''),
        resource_type: data.resourceType || null,
        resource_id: data.resourceId || null,
        status_code: Number(data.statusCode || 0),
        note: data.note || null,
        created_at: toIso(data.createdAt),
      };
    });

    return apiJson({ data: logs });
  } catch (err) {
    console.error('GET /api/admin/audit-logs failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to load audit logs.', 500);
  }
}
