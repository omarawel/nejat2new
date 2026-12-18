import { NextRequest, NextResponse } from 'next/server';
import {
  ensureRealtimePushSchedulerStarted,
  runRealtimePushTick,
} from '@/lib/realtime-push-scheduler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

let lastManualDispatchAt = 0;

function isAuthorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return true;
  const auth = req.headers.get('authorization') || '';
  if (auth === `Bearer ${secret}`) return true;
  const querySecret = req.nextUrl.searchParams.get('secret') || '';
  return querySecret === secret;
}

async function handleDispatch(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  ensureRealtimePushSchedulerStarted();

  const now = Date.now();
  const forceSync = now - lastManualDispatchAt >= 10_000;
  lastManualDispatchAt = now;

  const summary = await runRealtimePushTick({ forceSync });
  return NextResponse.json({
    ok: true,
    ...summary,
  });
}

export async function GET(req: NextRequest) {
  return handleDispatch(req);
}

export async function POST(req: NextRequest) {
  return handleDispatch(req);
}
