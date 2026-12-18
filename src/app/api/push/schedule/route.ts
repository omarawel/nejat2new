import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken } from '@/lib/firebase-admin';
import {
  computeGuestScheduleId,
  computeUserScheduleId,
  getVapidConfig,
  isTrustedPushEndpoint,
  sanitizeTopic,
  validatePushSubscription,
} from '@/lib/push-server';
import {
  getUserPushScheduleStatus,
  upsertUserPushSchedule,
  type ScheduledAzanConfig,
  type ScheduledReminderConfig,
} from '@/lib/realtime-push-scheduler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const VALID_TIME_RE = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

function parseAzanConfig(raw: unknown): ScheduledAzanConfig | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const obj = raw as Record<string, unknown>;
  const enabled = Boolean(obj.enabled);

  const rawPrayers = (obj.enabledPrayers || {}) as Record<string, unknown>;
  const enabledPrayers: Record<string, boolean> = {
    Fajr: rawPrayers.Fajr !== false,
    Dhuhr: rawPrayers.Dhuhr !== false,
    Asr: rawPrayers.Asr !== false,
    Maghrib: rawPrayers.Maghrib !== false,
    Isha: rawPrayers.Isha !== false,
  };

  const muezzin =
    typeof obj.muezzin === 'string' && /^[a-z0-9_-]{1,50}$/i.test(obj.muezzin)
      ? obj.muezzin
      : 'alafasy';
  const soundEnabled = obj.soundEnabled !== false;
  const notifyMinutesBefore =
    typeof obj.notifyMinutesBefore === 'number' && Number.isFinite(obj.notifyMinutesBefore)
      ? Math.max(0, Math.min(60, Math.round(obj.notifyMinutesBefore)))
      : 0;
  const language: 'de' | 'en' = obj.language === 'en' ? 'en' : 'de';

  const loc = (obj.location || {}) as Record<string, unknown>;
  const latitude =
    typeof loc.latitude === 'number' && Number.isFinite(loc.latitude) && loc.latitude >= -90 && loc.latitude <= 90
      ? loc.latitude
      : 51.2277;
  const longitude =
    typeof loc.longitude === 'number' && Number.isFinite(loc.longitude) && loc.longitude >= -180 && loc.longitude <= 180
      ? loc.longitude
      : 6.7735;
  const timezone =
    typeof loc.timezone === 'string' && loc.timezone.trim() && loc.timezone.length <= 100
      ? loc.timezone.trim()
      : 'Europe/Berlin';
  const city =
    typeof loc.city === 'string' && loc.city.trim()
      ? loc.city.trim().slice(0, 120)
      : 'Düsseldorf';
  const method =
    typeof loc.method === 'number' && Number.isFinite(loc.method) && loc.method >= 0 && loc.method <= 25
      ? Math.round(loc.method)
      : 4;

  return {
    enabled,
    enabledPrayers,
    muezzin,
    soundEnabled,
    notifyMinutesBefore,
    language,
    location: {
      latitude,
      longitude,
      timezone,
      city,
      method,
    },
  };
}

function parseReminders(raw: unknown): ScheduledReminderConfig[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const result: ScheduledReminderConfig[] = [];
  for (const item of raw.slice(0, 20)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const topic = sanitizeTopic(obj.topic);
    if (topic === 'azan') continue;
    const enabled = Boolean(obj.enabled);
    const time =
      typeof obj.time === 'string' && VALID_TIME_RE.test(obj.time.trim())
        ? obj.time.trim()
        : '08:00';
    const timezone =
      typeof obj.timezone === 'string' && obj.timezone.trim() && obj.timezone.length <= 100
        ? obj.timezone.trim()
        : 'Europe/Berlin';
    const language: 'de' | 'en' = obj.language === 'en' ? 'en' : 'de';
    result.push({ topic, enabled, time, timezone, language });
  }
  return result;
}

export async function GET(req: NextRequest) {
  const decoded = await verifyBearerToken(req.headers.get('authorization'));
  const endpointParam = req.nextUrl.searchParams.get('endpoint')?.trim() || '';

  let scheduleId: string | null = null;
  let mode: 'user' | 'guest' = 'user';

  if (decoded) {
    scheduleId = computeUserScheduleId(decoded.uid);
    mode = 'user';
  } else if (endpointParam && isTrustedPushEndpoint(endpointParam)) {
    scheduleId = computeGuestScheduleId(endpointParam);
    mode = 'guest';
  } else {
    return NextResponse.json({ error: 'Authentication or valid push endpoint required.' }, { status: 401 });
  }

  const vapid = await getVapidConfig();
  const status = await getUserPushScheduleStatus(scheduleId);

  return NextResponse.json({
    ok: true,
    mode,
    vapidConfigured: Boolean(vapid.publicKey && vapid.privateKey),
    ...status,
  });
}

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get('authorization'));

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const payload = body as Record<string, unknown>;
    const subscription = payload.subscription
      ? validatePushSubscription(payload.subscription)
      : null;

    if (payload.subscription && !subscription) {
      return NextResponse.json({ error: 'Invalid Web Push subscription.' }, { status: 400 });
    }

    // Security boundary: either authenticated Firebase user OR caller holding a valid trusted-host PushSubscription
    if (!decoded && !subscription) {
      return NextResponse.json(
        { error: 'Authentication or valid Web Push subscription required.' },
        { status: 401 }
      );
    }

    const scheduleId = decoded
      ? computeUserScheduleId(decoded.uid)
      : computeGuestScheduleId(subscription!.endpoint);

    const azan = parseAzanConfig(payload.azan);
    const reminders = parseReminders(payload.reminders);
    const replaceReminders = payload.replaceReminders === true;

    const status = await upsertUserPushSchedule(scheduleId, {
      authUid: decoded?.uid ?? null,
      subscription,
      azan,
      reminders,
      replaceReminders,
    });

    const vapid = await getVapidConfig();

    return NextResponse.json({
      ok: true,
      mode: decoded ? 'user' : 'guest',
      vapidConfigured: Boolean(vapid.publicKey && vapid.privateKey),
      ...status,
    });
  } catch (error) {
    console.error('Error syncing real-time push schedule:', error);
    return NextResponse.json(
      { error: 'Unable to sync push schedule.' },
      { status: 500 }
    );
  }
}
