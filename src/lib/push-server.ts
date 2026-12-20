import crypto from 'crypto';
import { getAdminFirestore } from './firebase-admin';

interface WebPushClient {
  generateVAPIDKeys: () => { publicKey: string; privateKey: string };
  generateRequestDetails: (
    subscription: ValidPushSubscription,
    payload?: string | Buffer | null,
    options?: Record<string, unknown>
  ) => unknown;
  sendNotification: (
    subscription: ValidPushSubscription,
    payload?: string | Buffer | null,
    options?: Record<string, unknown>
  ) => Promise<unknown>;
}

let cachedWebPushClient: WebPushClient | null = null;

async function getWebPushClient(): Promise<WebPushClient> {
  if (cachedWebPushClient) {
    return cachedWebPushClient;
  }
  const mod = (await import('web-push')) as unknown as Partial<WebPushClient> & {
    default?: Partial<WebPushClient>;
  };
  const resolved =
    typeof mod.sendNotification === 'function'
      ? mod
      : mod.default && typeof mod.default.sendNotification === 'function'
        ? mod.default
        : null;

  if (
    !resolved ||
    typeof resolved.sendNotification !== 'function' ||
    typeof resolved.generateVAPIDKeys !== 'function' ||
    typeof resolved.generateRequestDetails !== 'function'
  ) {
    throw new Error('web-push module failed to load sendNotification.');
  }

  cachedWebPushClient = resolved as WebPushClient;
  return cachedWebPushClient;
}

export async function generateVapidKeyPair(): Promise<{
  publicKey: string;
  privateKey: string;
}> {
  const webpush = await getWebPushClient();
  return webpush.generateVAPIDKeys();
}

export interface ValidPushSubscription {
  endpoint: string;
  expirationTime?: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface VapidConfig {
  publicKey: string | null;
  privateKey: string | null;
  subject: string;
}

const VALID_TOPICS = new Set([
  'azan',
  'verse_of_day',
  'hadith_of_day',
  'morning_dhikr',
  'evening_dhikr',
  'fasting_mondays_thursdays',
  'surah_kahf_friday',
  'daily_learning',
  'jummah_prep',
  'daily_hadith',
  'daily_verse',
  'jummah',
  'ramadan',
]);

export function sanitizeTopic(topic: unknown): string {
  if (typeof topic !== 'string') return 'azan';
  const cleaned = topic.trim().toLowerCase();
  return VALID_TOPICS.has(cleaned) ? cleaned : 'azan';
}

const TRUSTED_PUSH_HOST_SUFFIXES = [
  'fcm.googleapis.com',
  'android.googleapis.com',
  '.push.apple.com',
  '.push.services.mozilla.com',
  '.notify.windows.com',
  '.push.samsungosp.com',
  '.webpush.opera.com',
  '.push.brave.com',
  '.push.yandex.net',
  '.push.huawei.com',
];

function isTrustedPushHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return TRUSTED_PUSH_HOST_SUFFIXES.some((suffix) =>
    suffix.startsWith('.') ? host.endsWith(suffix) && host.length > suffix.length : host === suffix
  );
}

export function isTrustedPushEndpoint(endpoint: string): boolean {
  const trimmed = endpoint.trim();
  if (!trimmed || trimmed.length > 2000) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port) {
      return false;
    }
    return isTrustedPushHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function computeGuestScheduleId(endpoint: string): string {
  const digest = crypto.createHash('sha256').update(endpoint.trim()).digest('hex').slice(0, 32);
  return `guest_${digest}`;
}

export function computeUserScheduleId(uid: string): string {
  return `user_${uid}`;
}

export function validatePushSubscription(raw: unknown): ValidPushSubscription | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const endpoint = typeof obj.endpoint === 'string' ? obj.endpoint.trim() : '';
  if (!isTrustedPushEndpoint(endpoint)) return null;

  const keys = obj.keys as Record<string, unknown> | undefined;
  const p256dh = typeof keys?.p256dh === 'string' ? keys.p256dh.trim() : '';
  const auth = typeof keys?.auth === 'string' ? keys.auth.trim() : '';
  if (!p256dh || !auth || p256dh.length > 500 || auth.length > 500) {
    return null;
  }

  return {
    endpoint,
    expirationTime: typeof obj.expirationTime === 'number' ? obj.expirationTime : null,
    keys: {
      p256dh,
      auth,
    },
  };
}

export async function getVapidConfig(): Promise<VapidConfig> {
  let publicKey =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ||
    process.env.VAPID_PUBLIC_KEY?.trim() ||
    null;
  let privateKey = process.env.VAPID_PRIVATE_KEY?.trim() || null;
  const subject = process.env.VAPID_SUBJECT?.trim() || 'mailto:contact@nejatpro.com';

  if (!publicKey || !privateKey) {
    try {
      const db = getAdminFirestore();
      const apiKeysSnap = await db.collection('config').doc('apiKeys').get();
      if (apiKeysSnap.exists) {
        const data = apiKeysSnap.data();
        if (!publicKey && typeof data?.vapidPublicKey === 'string' && data.vapidPublicKey.trim()) {
          publicKey = data.vapidPublicKey.trim();
        }
        if (!privateKey && typeof data?.vapidPrivateKey === 'string' && data.vapidPrivateKey.trim()) {
          privateKey = data.vapidPrivateKey.trim();
        }
      }
      if (!publicKey) {
        const siteSnap = await db.collection('config').doc('siteSettings').get();
        if (siteSnap.exists) {
          const data = siteSnap.data();
          if (typeof data?.vapidPublicKey === 'string' && data.vapidPublicKey.trim()) {
            publicKey = data.vapidPublicKey.trim();
          }
        }
      }
    } catch {
      // Admin Firestore may be unavailable in starter preview; env fallback already handled above
    }
  }

  return { publicKey, privateKey, subject };
}

export async function validateWebPushDispatch(
  subscription: ValidPushSubscription,
  payload: Record<string, unknown>,
  options?: { ttlSeconds?: number }
): Promise<{ ok: boolean; error?: string }> {
  const vapid = await getVapidConfig();
  if (!vapid.publicKey || !vapid.privateKey) {
    return { ok: false, error: 'VAPID keys are not configured on the server.' };
  }

  const ttlSeconds =
    typeof options?.ttlSeconds === 'number' && Number.isFinite(options.ttlSeconds)
      ? Math.max(60, Math.min(86400, Math.round(options.ttlSeconds)))
      : 1800;

  try {
    const webpush = await getWebPushClient();
    webpush.generateRequestDetails(subscription, JSON.stringify(payload), {
      TTL: ttlSeconds,
      urgency: 'high',
      vapidDetails: {
        subject: vapid.subject,
        publicKey: vapid.publicKey,
        privateKey: vapid.privateKey,
      },
    });
    return { ok: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid Web Push configuration or subscription.';
    return { ok: false, error: message };
  }
}

export async function sendWebPushNotification(
  subscription: ValidPushSubscription,
  payload: Record<string, unknown>,
  options?: { ttlSeconds?: number }
): Promise<{ ok: boolean; statusCode?: number; error?: string }> {
  const vapid = await getVapidConfig();
  if (!vapid.publicKey || !vapid.privateKey) {
    return { ok: false, error: 'VAPID keys are not configured on the server.' };
  }

  const ttlSeconds =
    typeof options?.ttlSeconds === 'number' && Number.isFinite(options.ttlSeconds)
      ? Math.max(60, Math.min(86400, Math.round(options.ttlSeconds)))
      : 1800;

  try {
    const webpush = await getWebPushClient();
    await webpush.sendNotification(subscription, JSON.stringify(payload), {
      TTL: ttlSeconds,
      urgency: 'high',
      vapidDetails: {
        subject: vapid.subject,
        publicKey: vapid.publicKey,
        privateKey: vapid.privateKey,
      },
    });
    return { ok: true };
  } catch (err: unknown) {
    const statusCode =
      typeof err === 'object' && err !== null && 'statusCode' in err
        ? Number((err as { statusCode?: number }).statusCode)
        : undefined;
    const message = err instanceof Error ? err.message : 'Failed to send Web Push notification.';
    return { ok: false, statusCode, error: message };
  }
}
