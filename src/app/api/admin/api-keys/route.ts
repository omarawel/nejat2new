import { NextRequest } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { z } from 'zod';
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

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const DEFAULT_SCOPES = ['content:read', 'content:write', 'content:publish', 'media:write'];

const createKeySchema = z
  .object({
    name: z.string().trim().min(2, 'Key name must be at least 2 characters.').max(120),
    expires_at: z
      .string()
      .trim()
      .refine((v) => v === '' || !Number.isNaN(Date.parse(v)), {
        message: 'expires_at must be a valid ISO date string.',
      })
      .nullable()
      .optional(),
    scopes: z
      .array(z.enum(['content:read', 'content:write', 'content:publish', 'media:write']))
      .min(1)
      .max(4)
      .optional(),
  })
  .strict();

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

  try {
    const db = getAdminFirestore();
    const snap = await db.collection(API_KEYS_COLLECTION).limit(200).get();

    const keys = snap.docs
      .map((d) => {
        const data = d.data();
        const expiresAtIso = toIso(data.expiresAt);
        const isExpired = expiresAtIso ? Date.parse(expiresAtIso) <= Date.now() : false;
        return {
          id: d.id,
          name: String(data.name || ''),
          prefix: String(data.prefix || 'njp_...'),
          scopes: Array.isArray(data.scopes) ? data.scopes : [],
          status: data.status === 'revoked' ? 'revoked' : isExpired ? 'expired' : 'active',
          expires_at: expiresAtIso,
          last_used_at: toIso(data.lastUsedAt),
          request_count: typeof data.requestCount === 'number' ? data.requestCount : 0,
          created_at: toIso(data.createdAt),
          created_by: String(data.createdBy || ''),
          revoked_at: toIso(data.revokedAt),
          rotated_from_id: data.rotatedFromId || null,
        };
      })
      .sort((a, b) => Date.parse(b.created_at || '0') - Date.parse(a.created_at || '0'));

    return apiJson({ data: keys });
  } catch (err) {
    console.error('GET /api/admin/api-keys failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to load API keys.', 500);
  }
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin.ok) return admin.response;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = createKeySchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError('VALIDATION_ERROR', 'Invalid API key payload.', 422, parsed.error.flatten().fieldErrors);
  }

  const { name, expires_at, scopes } = parsed.data;
  let expiresTimestamp: Timestamp | null = null;
  if (expires_at && expires_at.length > 0) {
    const ms = Date.parse(expires_at);
    if (ms <= Date.now()) {
      return apiError('VALIDATION_ERROR', 'expires_at must be in the future.', 422);
    }
    expiresTimestamp = Timestamp.fromDate(new Date(ms));
  }

  try {
    const { rawKey, keyHash, prefix } = generateApiKeyPair();
    const now = Timestamp.now();
    const assignedScopes = scopes && scopes.length > 0 ? scopes : DEFAULT_SCOPES;

    const db = getAdminFirestore();
    const docRef = await db.collection(API_KEYS_COLLECTION).add({
      name,
      prefix,
      keyHash,
      scopes: assignedScopes,
      status: 'active',
      expiresAt: expiresTimestamp,
      lastUsedAt: null,
      requestCount: 0,
      createdAt: now,
      createdBy: admin.email || admin.uid,
      revokedAt: null,
      rotatedFromId: null,
    });

    void writeAuditLog({
      action: 'key.create',
      actorType: 'admin',
      actorId: admin.uid,
      keyId: docRef.id,
      keyName: name,
      method: 'POST',
      path: '/api/admin/api-keys',
      resourceType: 'api_key',
      resourceId: docRef.id,
      statusCode: 201,
      ipHash: getClientIpHash(req),
    });

    return apiJson(
      {
        data: {
          id: docRef.id,
          name,
          prefix,
          scopes: assignedScopes,
          status: 'active',
          expires_at: expiresTimestamp ? expiresTimestamp.toDate().toISOString() : null,
          created_at: now.toDate().toISOString(),
          // Returned ONCE on creation only — never persisted in plaintext
          api_key: rawKey,
        },
      },
      201
    );
  } catch (err) {
    console.error('POST /api/admin/api-keys failed:', err instanceof Error ? err.message : err);
    return apiError('INTERNAL_ERROR', 'Failed to create API key.', 500);
  }
}
