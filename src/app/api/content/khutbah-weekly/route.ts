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
  parseDailyPublishDate,
  sanitizePlainTextField,
  updateWeeklyKhutbahSchema,
} from '@/lib/content-api-types';
import {
  WEEKLY_KHUTBAH_DOC_PATH,
  mapWeeklyKhutbahDocToDTO,
  revalidateEditorialRoutes,
} from '@/lib/content-api-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authResult = await authenticateContentApiRequest(req, 'daily:read');
  if (!authResult.ok) return authResult.response;

  try {
    const db = getAdminFirestore();
    const snap = await db.doc(WEEKLY_KHUTBAH_DOC_PATH).get();
    const dto = snap.exists ? mapWeeklyKhutbahDocToDTO(snap.data()) : null;

    void writeAuditLog({
      action: 'khutbah_weekly.read',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'GET',
      path: '/api/content/khutbah-weekly',
      resourceType: 'khutbah-weekly',
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('GET /api/content/khutbah-weekly failed:', err instanceof Error ? err.message : err);
    return apiError(
      'INTERNAL_ERROR',
      'Failed to load weekly Khutbah.',
      500,
      undefined,
      authResult.rateLimit
    );
  }
}

export async function PUT(req: NextRequest) {
  const authResult = await authenticateContentApiRequest(req, 'daily:write');
  if (!authResult.ok) return authResult.response;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return apiError(
      'INVALID_JSON',
      'Request body must be valid JSON.',
      400,
      undefined,
      authResult.rateLimit
    );
  }

  const parsed = updateWeeklyKhutbahSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid weekly Khutbah payload.',
      422,
      parsed.error.flatten().fieldErrors,
      authResult.rateLimit
    );
  }

  const input = parsed.data;

  try {
    const { isoDate } = parseDailyPublishDate(input.date);
    const title = sanitizePlainTextField(input.title, 240);
    const speaker = sanitizePlainTextField(input.speaker, 160);
    const summary = sanitizePlainTextField(input.summary, 4000);
    const points = input.points
      .map((p) => sanitizePlainTextField(p, 500))
      .filter((p) => p.length > 0);

    if (!title || !speaker || !summary || points.length === 0) {
      return apiError(
        'VALIDATION_ERROR',
        'title, speaker, summary, and at least one key point are required after sanitization.',
        422,
        undefined,
        authResult.rateLimit
      );
    }

    const now = Timestamp.now();
    const payload: Record<string, unknown> = {
      title,
      speaker,
      date: isoDate,
      summary,
      points,
      videoUrl: input.video_url && input.video_url.length > 0 ? input.video_url : '',
      updatedAt: now,
      updatedByApiKeyId: authResult.apiKey.id,
      updatedBySource: 'api',
    };

    const db = getAdminFirestore();
    await db.doc(WEEKLY_KHUTBAH_DOC_PATH).set(payload, { merge: true });
    const updatedSnap = await db.doc(WEEKLY_KHUTBAH_DOC_PATH).get();
    const dto = mapWeeklyKhutbahDocToDTO(updatedSnap.data());

    revalidateEditorialRoutes('khutbah-weekly');

    void writeAuditLog({
      action: 'khutbah_weekly.update',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'PUT',
      path: '/api/content/khutbah-weekly',
      resourceType: 'khutbah-weekly',
      resourceId: 'weeklyKhutbah',
      statusCode: 200,
      ipHash: authResult.ipHash,
      note: `date=${isoDate}`,
    });

    return apiJson({ data: dto }, 200, authResult.rateLimit);
  } catch (err) {
    console.error('PUT /api/content/khutbah-weekly failed:', err instanceof Error ? err.message : err);
    return apiError(
      'INTERNAL_ERROR',
      'Failed to update weekly Khutbah.',
      500,
      undefined,
      authResult.rateLimit
    );
  }
}

export const POST = PUT;
