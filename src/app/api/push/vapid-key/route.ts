import { NextResponse } from 'next/server';
import { getVapidConfig } from '@/lib/push-server';
import { ensureRealtimePushSchedulerStarted } from '@/lib/realtime-push-scheduler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  ensureRealtimePushSchedulerStarted();
  const vapid = await getVapidConfig();
  return NextResponse.json({
    publicKey: vapid.publicKey,
    configured: Boolean(vapid.publicKey && vapid.privateKey),
  });
}
