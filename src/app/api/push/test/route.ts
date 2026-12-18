import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken, getAdminFirestore } from '@/lib/firebase-admin';
import {
  computeUserScheduleId,
  sendWebPushNotification,
  validatePushSubscription,
  type ValidPushSubscription,
} from '@/lib/push-server';
import { getStoredPushSubscriptions } from '@/lib/realtime-push-scheduler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get('authorization'));

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const {
      subscription: rawSub,
      title,
      body: notifBody,
      muezzin = 'alafasy',
      soundEnabled = true,
      topic = 'azan',
      url: rawUrl,
      delaySeconds: rawDelay,
    } = body as Record<string, unknown>;

    let targetSub: ValidPushSubscription | null = validatePushSubscription(rawSub);

    // Guest devices must supply a strictly validated PushSubscription (trusted push hosts only)
    if (!decoded && !targetSub) {
      return NextResponse.json(
        { error: 'Authentication or valid Web Push subscription required.' },
        { status: 401 }
      );
    }

    if (!targetSub && decoded) {
      const stored = await getStoredPushSubscriptions(computeUserScheduleId(decoded.uid));
      if (stored.length > 0) {
        targetSub = stored[stored.length - 1];
      }
    }

    if (!targetSub && decoded) {
      try {
        const db = getAdminFirestore();
        const devicesSnap = await db
          .collection('users')
          .doc(decoded.uid)
          .collection('pushDevices')
          .limit(1)
          .get();
        if (!devicesSnap.empty) {
          targetSub = validatePushSubscription(devicesSnap.docs[0].data());
        }
        if (!targetSub) {
          const snap = await db
            .collection('users')
            .doc(decoded.uid)
            .collection('subscriptionsByTopic')
            .doc('azan')
            .get();
          if (snap.exists) {
            targetSub = validatePushSubscription(snap.data());
          }
        }
      } catch {
        // ignore if admin read unavailable
      }
    }

    if (!targetSub) {
      return NextResponse.json(
        { error: 'No valid Web Push subscription provided.' },
        { status: 400 }
      );
    }

    const safeTopic =
      typeof topic === 'string' && /^[a-z0-9_-]{1,60}$/i.test(topic) ? topic : 'azan';
    const safeMuezzin =
      typeof muezzin === 'string' && /^[a-z0-9_-]{1,50}$/i.test(muezzin)
        ? muezzin
        : 'alafasy';
    const safeTitle =
      typeof title === 'string' && title.trim()
        ? title.trim().slice(0, 120)
        : 'Nejat Pro • Azan-Push-Test';
    const safeBody =
      typeof notifBody === 'string' && notifBody.trim()
        ? notifBody.trim().slice(0, 240)
        : 'Azan Push-Benachrichtigung funktioniert!';
    const safeSound = safeTopic === 'azan' && soundEnabled !== false;

    const delaySeconds =
      typeof rawDelay === 'number' && Number.isFinite(rawDelay)
        ? Math.max(0, Math.min(20, Math.round(rawDelay)))
        : 0;

    const isSafeRelativeUrl =
      typeof rawUrl === 'string' &&
      rawUrl.startsWith('/') &&
      !rawUrl.startsWith('//') &&
      rawUrl.length <= 200;

    const targetUrl = isSafeRelativeUrl
      ? rawUrl
      : safeTopic === 'azan'
        ? `/azan?playAzan=1&muezzin=${encodeURIComponent(safeMuezzin)}&prayer=Test`
        : '/reminders';

    // Wait server-side when requested (e.g. 10s delayed closed-app background push test)
    if (delaySeconds > 0) {
      await new Promise((resolve) => setTimeout(resolve, delaySeconds * 1000));
    }

    const result = await sendWebPushNotification(
      targetSub,
      {
        title: safeTitle,
        body: safeBody,
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        tag: `nejat-push-test-${safeTopic}-${Date.now()}`,
        topic: safeTopic,
        muezzin: safeTopic === 'azan' ? safeMuezzin : undefined,
        prayer: safeTopic === 'azan' ? 'Test' : undefined,
        soundEnabled: safeSound,
        url: targetUrl,
        data: {
          url: targetUrl,
          topic: safeTopic,
          muezzin: safeTopic === 'azan' ? safeMuezzin : undefined,
          prayer: safeTopic === 'azan' ? 'Test' : undefined,
          soundEnabled: safeSound,
        },
      },
      { ttlSeconds: 600 }
    );

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error, statusCode: result.statusCode },
        { status: result.statusCode === 410 ? 410 : 503 }
      );
    }

    return NextResponse.json({ ok: true, delaySeconds });
  } catch (error) {
    console.error('Error sending test Web Push:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to send Web Push test.' },
      { status: 500 }
    );
  }
}
