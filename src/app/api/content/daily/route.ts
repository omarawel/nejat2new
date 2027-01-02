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
  DAILY_CONTENT_TYPES,
  type DailyContentApiType,
  createDailyContentSchema,
  listDailyContentQuerySchema,
  parseDailyPublishDate,
  resolveOptionalImageInput,
  sanitizePlainTextField,
} from '@/lib/content-api-types';
import {
  DAILY_CONTENT_COLLECTION,
  mapDailyDocToDTO,
  revalidateEditorialRoutes,
} from '@/lib/content-api-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function cleanOptionalField(value: string | null | undefined, maxLen: number): string | undefined {
  if (typeof value !== 'string') return undefined;
  const cleaned = sanitizePlainTextField(value, maxLen);
  return cleaned.length > 0 ? cleaned : undefined;
}

export async function GET(req: NextRequest) {
  const authResult = await authenticateContentApiRequest(req, 'daily:read');
  if (!authResult.ok) return authResult.response;

  const { searchParams } = new URL(req.url);
  const parsed = listDailyContentQuerySchema.safeParse({
    type: searchParams.get('type') || undefined,
    date: searchParams.get('date') || undefined,
    limit: searchParams.get('limit') || undefined,
  });

  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid query parameters.',
      400,
      parsed.error.flatten().fieldErrors,
      authResult.rateLimit
    );
  }

  const { type, date, limit } = parsed.data;
  const typesToQuery: readonly DailyContentApiType[] = type ? [type] : DAILY_CONTENT_TYPES;

  try {
    const db = getAdminFirestore();
    const results = await Promise.all(
      typesToQuery.map(async (dailyType) => {
        const snap = await db
          .collection(DAILY_CONTENT_COLLECTION)
          .doc(dailyType)
          .collection('items')
          .orderBy('publishDate', 'desc')
          .limit(date ? 120 : limit)
          .get();

        return snap.docs.map((docSnap) => mapDailyDocToDTO(dailyType, docSnap));
      })
    );

    let items = results.flat();
    if (date) {
      items = items.filter((item) => item.publish_date === date);
    }

    items.sort((a, b) => Date.parse(b.publish_at) - Date.parse(a.publish_at));
    items = items.slice(0, limit);

    void writeAuditLog({
      action: 'daily.list',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'GET',
      path: '/api/content/daily',
      resourceType: type || 'daily',
      statusCode: 200,
      ipHash: authResult.ipHash,
    });

    return apiJson(
      {
        data: items,
        meta: {
          count: items.length,
          types: typesToQuery,
          date: date || null,
        },
      },
      200,
      authResult.rateLimit
    );
  } catch (err) {
    console.error('GET /api/content/daily failed:', err instanceof Error ? err.message : err);
    return apiError(
      'INTERNAL_ERROR',
      'Failed to list daily content items.',
      500,
      undefined,
      authResult.rateLimit
    );
  }
}

export async function POST(req: NextRequest) {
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

  const parsed = createDailyContentSchema.safeParse(rawBody);
  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      'Invalid daily content payload.',
      422,
      parsed.error.flatten().fieldErrors,
      authResult.rateLimit
    );
  }

  const input = parsed.data;

  try {
    const { date: publishDateObj, isoDate } = parseDailyPublishDate(input.publish_date);
    const publishTimestamp = Timestamp.fromDate(publishDateObj);
    const now = Timestamp.now();

    const contentDe = cleanOptionalField(input.content_de, 12000);
    const contentEn = cleanOptionalField(input.content_en, 12000);
    const textDe = cleanOptionalField(input.text_de, 6000) || contentDe || '';
    const textEn = cleanOptionalField(input.text_en, 6000) || contentEn || '';

    if (!textDe || !textEn) {
      return apiError(
        'VALIDATION_ERROR',
        'Both German and English text fields are required after sanitization.',
        422,
        undefined,
        authResult.rateLimit
      );
    }

    const docData: Record<string, unknown> = {
      text_de: textDe,
      text_en: textEn,
      publishDate: publishTimestamp,
      updatedAt: now,
      createdByApiKeyId: authResult.apiKey.id,
      createdBySource: 'api',
    };

    const resolvedImg = resolveOptionalImageInput(input);
    const cleanedImageAlt = cleanOptionalField(input.image_alt, 300);

    const optionalFields: Array<[string, string | undefined]> = [
      ['arabic', cleanOptionalField(input.arabic, 6000)],
      ['surah_de', cleanOptionalField(input.surah_de, 200)],
      ['surah_en', cleanOptionalField(input.surah_en, 200)],
      ['reference', cleanOptionalField(input.reference, 300)],
      ['author_de', cleanOptionalField(input.author_de, 200)],
      ['author_en', cleanOptionalField(input.author_en, 200)],
      ['title_de', cleanOptionalField(input.title_de, 300)],
      ['title_en', cleanOptionalField(input.title_en, 300)],
      ['content_de', contentDe || (input.type === 'prophet-post' ? textDe : undefined)],
      ['content_en', contentEn || (input.type === 'prophet-post' ? textEn : undefined)],
      ['source_de', cleanOptionalField(input.source_de, 300)],
      ['source_en', cleanOptionalField(input.source_en, 300)],
      ['imageAlt', cleanedImageAlt],
    ];

    for (const [key, val] of optionalFields) {
      if (val !== undefined) {
        docData[key] = val;
      }
    }

    if (resolvedImg.provided && resolvedImg.value) {
      docData.imageUrl = resolvedImg.value;
      docData.coverImageUrl = resolvedImg.value;
    }

    const db = getAdminFirestore();
    const itemsCol = db
      .collection(DAILY_CONTENT_COLLECTION)
      .doc(input.type)
      .collection('items');

    let docId = '';
    let statusCode = 201;

    if (input.replace_existing_for_date) {
      const startOfDay = Timestamp.fromDate(new Date(`${isoDate}T00:00:00.000Z`));
      const endOfDay = Timestamp.fromDate(new Date(`${isoDate}T23:59:59.999Z`));
      const existingSnap = await itemsCol
        .where('publishDate', '>=', startOfDay)
        .where('publishDate', '<=', endOfDay)
        .limit(1)
        .get();

      if (!existingSnap.empty) {
        const existingDoc = existingSnap.docs[0];
        const existingData = existingDoc.data();
        // Preserve previously attached image if caller did not pass image_url/cover_image_url
        if (!resolvedImg.provided) {
          const prevImg = existingData.coverImageUrl || existingData.imageUrl;
          if (typeof prevImg === 'string' && prevImg.trim().length > 0) {
            docData.imageUrl = prevImg.trim();
            docData.coverImageUrl = prevImg.trim();
          }
        }
        if (input.image_alt === undefined && typeof existingData.imageAlt === 'string' && existingData.imageAlt.trim().length > 0) {
          docData.imageAlt = existingData.imageAlt.trim();
        }
        await existingDoc.ref.set(
          {
            ...docData,
            createdAt: existingData.createdAt || now,
          },
          { merge: false }
        );
        docId = existingDoc.id;
        statusCode = 200;
        docData.createdAt = existingData.createdAt || now;
      }
    }

    if (!docId) {
      docData.createdAt = now;
      const newRef = await itemsCol.add(docData);
      docId = newRef.id;
    }

    const dto = mapDailyDocToDTO(input.type, {
      id: docId,
      data: () => docData,
    });

    revalidateEditorialRoutes(input.type);

    void writeAuditLog({
      action: statusCode === 200 ? 'daily.upsert' : 'daily.create',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'POST',
      path: '/api/content/daily',
      resourceType: `daily:${input.type}`,
      resourceId: docId,
      statusCode,
      ipHash: authResult.ipHash,
      note: `publish_date=${isoDate}`,
    });

    return apiJson({ data: dto }, statusCode, authResult.rateLimit);
  } catch (err) {
    console.error('POST /api/content/daily failed:', err instanceof Error ? err.message : err);
    return apiError(
      'INTERNAL_ERROR',
      'Failed to publish daily content item.',
      500,
      undefined,
      authResult.rateLimit
    );
  }
}
