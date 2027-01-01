import { NextRequest } from 'next/server';
import { GET as listDaily, POST as createDaily } from '@/app/api/content/daily/route';
import { apiError } from '@/lib/content-api-auth';
import { normalizeDailyContentType } from '@/lib/content-api-types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function forwardWithDailyType(req: NextRequest, resolvedType: string, bodyJson?: unknown): NextRequest {
  const url = new URL(req.url);
  if (req.method === 'GET') {
    url.searchParams.set('type', resolvedType);
    return new NextRequest(url, {
      method: 'GET',
      headers: req.headers,
    });
  }
  const mergedBody =
    bodyJson && typeof bodyJson === 'object' && !Array.isArray(bodyJson)
      ? { ...(bodyJson as Record<string, unknown>), type: resolvedType }
      : { type: resolvedType };
  return new NextRequest(url, {
    method: 'POST',
    headers: req.headers,
    body: JSON.stringify(mergedBody),
  });
}

export async function GET(
  req: NextRequest,
  context: { params: { type: string } }
) {
  const resolved = normalizeDailyContentType(context.params.type);
  if (!resolved) {
    return apiError(
      'NOT_FOUND',
      `Unknown daily content type "${context.params.type}". Supported types: hadith, verse (or quran), quote, prophet-post, ramadan-verse, ramadan-hadith.`,
      404
    );
  }
  return listDaily(forwardWithDailyType(req, resolved));
}

export async function POST(
  req: NextRequest,
  context: { params: { type: string } }
) {
  const resolved = normalizeDailyContentType(context.params.type);
  if (!resolved) {
    return apiError(
      'NOT_FOUND',
      `Unknown daily content type "${context.params.type}". Supported types: hadith, verse (or quran), quote, prophet-post, ramadan-verse, ramadan-hadith.`,
      404
    );
  }
  let rawBody: unknown = {};
  try {
    rawBody = await req.json();
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON.', 400);
  }
  return createDaily(forwardWithDailyType(req, resolved, rawBody));
}
