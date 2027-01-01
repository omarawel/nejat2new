import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore, verifyBearerToken } from './firebase-admin';

export const API_KEY_PREFIX = 'njp_';
export const RATE_LIMIT_PER_MINUTE = 60;
export const API_KEYS_COLLECTION = 'apiKeys';
export const API_AUDIT_COLLECTION = 'apiAuditLogs';

const BOOTSTRAPPED_ADMIN_EMAIL = 'omerawel7@gmail.com';
const WINDOW_MS = 60_000;

export const CONTENT_API_SCOPES = [
  'content:read',
  'content:write',
  'content:publish',
  'daily:read',
  'daily:write',
  'media:write',
] as const;

export type ContentApiScope = (typeof CONTENT_API_SCOPES)[number];

export interface VerifiedApiKey {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtUnix: number;
  retryAfterSeconds: number;
}

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

function pruneOldBuckets(now: number) {
  if (rateBuckets.size < 500) return;
  for (const [key, bucket] of rateBuckets.entries()) {
    bucket.timestamps = bucket.timestamps.filter((t) => now - t < WINDOW_MS);
    if (bucket.timestamps.length === 0) {
      rateBuckets.delete(key);
    }
  }
}

export function checkRateLimit(bucketKey: string, limit = RATE_LIMIT_PER_MINUTE): RateLimitResult {
  const now = Date.now();
  pruneOldBuckets(now);

  const bucket = rateBuckets.get(bucketKey) || { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < WINDOW_MS);

  const resetAtMs =
    bucket.timestamps.length > 0 ? bucket.timestamps[0] + WINDOW_MS : now + WINDOW_MS;
  const resetAtUnix = Math.ceil(resetAtMs / 1000);

  if (bucket.timestamps.length >= limit) {
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAtMs - now) / 1000));
    rateBuckets.set(bucketKey, bucket);
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetAtUnix,
      retryAfterSeconds,
    };
  }

  bucket.timestamps.push(now);
  rateBuckets.set(bucketKey, bucket);
  return {
    allowed: true,
    limit,
    remaining: Math.max(0, limit - bucket.timestamps.length),
    resetAtUnix,
    retryAfterSeconds: 0,
  };
}

export function applyRateLimitHeaders(res: NextResponse, rl: RateLimitResult): NextResponse {
  res.headers.set('X-RateLimit-Limit', String(rl.limit));
  res.headers.set('X-RateLimit-Remaining', String(rl.remaining));
  res.headers.set('X-RateLimit-Reset', String(rl.resetAtUnix));
  if (!rl.allowed && rl.retryAfterSeconds > 0) {
    res.headers.set('Retry-After', String(rl.retryAfterSeconds));
  }
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  return res;
}

export function apiJson(
  data: unknown,
  status = 200,
  rl?: RateLimitResult
): NextResponse {
  const res = NextResponse.json(data, { status });
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('X-Content-Type-Options', 'nosniff');
  if (rl) applyRateLimitHeaders(res, rl);
  return res;
}

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
  rl?: RateLimitResult
): NextResponse {
  const payload: Record<string, unknown> = {
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
  };
  return apiJson(payload, status, rl);
}

export function generateApiKeyPair(): { rawKey: string; keyHash: string; prefix: string } {
  const randomPart = crypto.randomBytes(32).toString('base64url');
  const rawKey = `${API_KEY_PREFIX}${randomPart}`;
  const keyHash = hashApiKey(rawKey);
  const prefix = `${rawKey.slice(0, 12)}...${rawKey.slice(-4)}`;
  return { rawKey, keyHash, prefix };
}

export function hashApiKey(rawKey: string): string {
  return crypto.createHash('sha256').update(rawKey, 'utf8').digest('hex');
}

function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

export function getClientIpHash(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('x-real-ip') || 'unknown';
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
}

export function isHttpsRequest(req: NextRequest): boolean {
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').toLowerCase();
  const hostname = host.split(':')[0];
  // Allow plain HTTP strictly on local loopback for development / local testing
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
    return true;
  }
  const forwardedProto = req.headers.get('x-forwarded-proto');
  if (forwardedProto) {
    return forwardedProto.split(',')[0].trim().toLowerCase() === 'https';
  }
  try {
    return new URL(req.url).protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractRawApiKey(req: NextRequest): string | null {
  const headerKey = req.headers.get('x-api-key');
  if (headerKey && headerKey.trim()) {
    return headerKey.trim();
  }
  const authHeader = req.headers.get('authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  return null;
}

export async function writeAuditLog(entry: {
  action: string;
  actorType: 'api_key' | 'admin' | 'anonymous';
  actorId: string;
  keyId?: string | null;
  keyName?: string | null;
  method: string;
  path: string;
  resourceType?: string | null;
  resourceId?: string | null;
  statusCode: number;
  ipHash?: string | null;
  note?: string | null;
}): Promise<void> {
  try {
    const db = getAdminFirestore();
    await db.collection(API_AUDIT_COLLECTION).add({
      action: entry.action.slice(0, 80),
      actorType: entry.actorType,
      actorId: entry.actorId.slice(0, 128),
      keyId: entry.keyId ?? null,
      keyName: entry.keyName ? entry.keyName.slice(0, 120) : null,
      method: entry.method.slice(0, 16),
      path: entry.path.slice(0, 240),
      resourceType: entry.resourceType ?? null,
      resourceId: entry.resourceId ?? null,
      statusCode: entry.statusCode,
      ipHash: entry.ipHash ?? null,
      note: entry.note ? entry.note.slice(0, 240) : null,
      createdAt: Timestamp.now(),
    });
  } catch (err) {
    console.warn(
      'Content API audit log write skipped:',
      err instanceof Error ? err.message : 'unknown error'
    );
  }
}

export interface ContentApiAuthOutcome {
  ok: true;
  apiKey: VerifiedApiKey;
  rateLimit: RateLimitResult;
  ipHash: string;
}

export interface ContentApiAuthFailure {
  ok: false;
  response: NextResponse;
}

export function hasRequiredContentScope(
  scopes: string[],
  requiredScope: ContentApiScope
): boolean {
  if (scopes.includes(requiredScope)) return true;
  // Backward compatibility: existing Content API keys with content:read / content:write + content:publish
  // can immediately read and publish daily posts without requiring key regeneration.
  if (requiredScope === 'daily:read' && scopes.includes('content:read')) {
    return true;
  }
  if (
    requiredScope === 'daily:write' &&
    scopes.includes('content:write') &&
    scopes.includes('content:publish')
  ) {
    return true;
  }
  return false;
}

export async function authenticateContentApiRequest(
  req: NextRequest,
  requiredScope: ContentApiScope
): Promise<ContentApiAuthOutcome | ContentApiAuthFailure> {
  const path = new URL(req.url).pathname;
  const ipHash = getClientIpHash(req);

  // 1. Enforce HTTPS outside local loopback
  if (!isHttpsRequest(req)) {
    return {
      ok: false,
      response: apiError(
        'HTTPS_REQUIRED',
        'HTTPS is required for all Content API requests.',
        403
      ),
    };
  }

  // 2. IP-level pre-check against brute force
  const ipLimit = checkRateLimit(`ip:${ipHash}`, RATE_LIMIT_PER_MINUTE * 2);
  if (!ipLimit.allowed) {
    void writeAuditLog({
      action: 'rate_limited',
      actorType: 'anonymous',
      actorId: `ip:${ipHash}`,
      method: req.method,
      path,
      statusCode: 429,
      ipHash,
      note: 'IP rate limit exceeded',
    });
    return {
      ok: false,
      response: apiError(
        'RATE_LIMIT_EXCEEDED',
        'Too many requests. Please wait before retrying.',
        429,
        undefined,
        ipLimit
      ),
    };
  }

  // 3. Extract API key from X-API-Key or Authorization: Bearer
  const rawKey = extractRawApiKey(req);
  if (!rawKey) {
    return {
      ok: false,
      response: apiError(
        'UNAUTHORIZED',
        'Missing API key. Provide it in the X-API-Key header or as Authorization: Bearer <key>.',
        401
      ),
    };
  }

  if (!rawKey.startsWith(API_KEY_PREFIX) || rawKey.length < 24 || rawKey.length > 200) {
    void writeAuditLog({
      action: 'auth.failed',
      actorType: 'anonymous',
      actorId: `ip:${ipHash}`,
      method: req.method,
      path,
      statusCode: 401,
      ipHash,
      note: 'Malformed API key format',
    });
    return {
      ok: false,
      response: apiError('INVALID_API_KEY', 'Invalid API key.', 401),
    };
  }

  // 4. Look up hashed key in Firestore (Admin SDK)
  const keyHash = hashApiKey(rawKey);
  let matchedDoc: { id: string; data: Record<string, unknown> } | null = null;

  try {
    const db = getAdminFirestore();
    const snap = await db
      .collection(API_KEYS_COLLECTION)
      .where('keyHash', '==', keyHash)
      .limit(1)
      .get();

    if (!snap.empty) {
      const d = snap.docs[0];
      const storedHash = String(d.data()?.keyHash || '');
      if (constantTimeHexEqual(storedHash, keyHash)) {
        matchedDoc = { id: d.id, data: d.data() as Record<string, unknown> };
      }
    }
  } catch (err) {
    console.error('Content API key lookup failed:', err instanceof Error ? err.message : err);
    return {
      ok: false,
      response: apiError(
        'AUTH_BACKEND_UNAVAILABLE',
        'Unable to verify API key against Firestore backend.',
        503
      ),
    };
  }

  if (!matchedDoc) {
    void writeAuditLog({
      action: 'auth.failed',
      actorType: 'anonymous',
      actorId: `ip:${ipHash}`,
      method: req.method,
      path,
      statusCode: 401,
      ipHash,
      note: 'Unknown API key',
    });
    return {
      ok: false,
      response: apiError('INVALID_API_KEY', 'Invalid or revoked API key.', 401),
    };
  }

  const data = matchedDoc.data;
  if (data.status !== 'active') {
    void writeAuditLog({
      action: 'auth.failed',
      actorType: 'api_key',
      actorId: matchedDoc.id,
      keyId: matchedDoc.id,
      keyName: String(data.name || ''),
      method: req.method,
      path,
      statusCode: 401,
      ipHash,
      note: 'Revoked API key used',
    });
    return {
      ok: false,
      response: apiError('API_KEY_REVOKED', 'This API key has been revoked.', 401),
    };
  }

  // Check optional expiry
  const rawExpiresAt = data.expiresAt as { toMillis?: () => number } | null | undefined;
  if (rawExpiresAt && typeof rawExpiresAt.toMillis === 'function') {
    if (rawExpiresAt.toMillis() <= Date.now()) {
      void writeAuditLog({
        action: 'auth.failed',
        actorType: 'api_key',
        actorId: matchedDoc.id,
        keyId: matchedDoc.id,
        keyName: String(data.name || ''),
        method: req.method,
        path,
        statusCode: 401,
        ipHash,
        note: 'Expired API key used',
      });
      return {
        ok: false,
        response: apiError('API_KEY_EXPIRED', 'This API key has expired.', 401),
      };
    }
  }

  // 5. Scope enforcement (strictly content & daily endpoints only)
  const scopes = Array.isArray(data.scopes)
    ? data.scopes.filter((s): s is string => typeof s === 'string')
    : [];
  if (!hasRequiredContentScope(scopes, requiredScope)) {
    return {
      ok: false,
      response: apiError(
        'FORBIDDEN_SCOPE',
        `API key lacks required scope: ${requiredScope}.`,
        403
      ),
    };
  }

  // 6. Per-key rate limit (60 req/min)
  const keyLimit = checkRateLimit(`key:${matchedDoc.id}`, RATE_LIMIT_PER_MINUTE);
  if (!keyLimit.allowed) {
    void writeAuditLog({
      action: 'rate_limited',
      actorType: 'api_key',
      actorId: matchedDoc.id,
      keyId: matchedDoc.id,
      keyName: String(data.name || ''),
      method: req.method,
      path,
      statusCode: 429,
      ipHash,
      note: 'API key rate limit exceeded (60/min)',
    });
    return {
      ok: false,
      response: apiError(
        'RATE_LIMIT_EXCEEDED',
        `Rate limit of ${RATE_LIMIT_PER_MINUTE} requests per minute exceeded.`,
        429,
        undefined,
        keyLimit
      ),
    };
  }

  // 7. Best-effort async usage tracking (does not block response)
  try {
    const db = getAdminFirestore();
    void db
      .collection(API_KEYS_COLLECTION)
      .doc(matchedDoc.id)
      .update({
        lastUsedAt: Timestamp.now(),
        requestCount: (typeof data.requestCount === 'number' ? data.requestCount : 0) + 1,
      })
      .catch(() => {});
  } catch {
    // ignore background stat update errors
  }

  return {
    ok: true,
    apiKey: {
      id: matchedDoc.id,
      name: String(data.name || 'Content API Key'),
      prefix: String(data.prefix || 'njp_...'),
      scopes,
    },
    rateLimit: keyLimit,
    ipHash,
  };
}

export async function verifyAdminRequest(req: NextRequest): Promise<
  | { ok: true; uid: string; email: string | null }
  | { ok: false; response: NextResponse }
> {
  const decoded = await verifyBearerToken(req.headers.get('authorization'));
  if (!decoded) {
    return {
      ok: false,
      response: apiError('UNAUTHORIZED', 'Admin Firebase ID token required.', 401),
    };
  }

  const isBootstrapped =
    decoded.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL &&
    decoded.email_verified === true;

  if (isBootstrapped) {
    return { ok: true, uid: decoded.uid, email: decoded.email ?? null };
  }

  try {
    const db = getAdminFirestore();
    const userSnap = await db.collection('users').doc(decoded.uid).get();
    if (userSnap.exists && userSnap.data()?.isAdmin === true) {
      return { ok: true, uid: decoded.uid, email: decoded.email ?? null };
    }
  } catch (err) {
    console.error('Admin verification lookup failed:', err instanceof Error ? err.message : err);
    return {
      ok: false,
      response: apiError(
        'ADMIN_CHECK_FAILED',
        'Unable to verify admin privileges against Firestore.',
        503
      ),
    };
  }

  return {
    ok: false,
    response: apiError('FORBIDDEN', 'Admin privileges required.', 403),
  };
}
