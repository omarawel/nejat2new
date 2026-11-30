import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken, getAdminFirestore } from '@/lib/firebase-admin';
import {
  sendWebPushNotification,
  validatePushSubscription,
  type ValidPushSubscription,
} from '@/lib/push-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get('authorization'));
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
    }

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
    } = body as Record<string, unknown>;

    let targetSub: ValidPushSubscription | null = validatePushSubscription(rawSub);

    if (!targetSub) {
      try {
        const db = getAdminFirestore();
        const snap = await db
          .collection('users')
          .doc(decoded.uid)
          .collection('subscriptionsByTopic')
          .doc('azan')
          .get();
        if (snap.exists) {
          targetSub = validatePushSubscription(snap.data());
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
    const safeSound = soundEnabled !== false;

    const azanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(safeMuezzin)}&prayer=Test`;

    const result = await sendWebPushNotification(targetSub, {
      title: safeTitle,
      body: safeBody,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: `nejat-azan-test-${Date.now()}`,
      muezzin: safeMuezzin,
      prayer: 'Test',
      soundEnabled: safeSound,
      url: azanUrl,
      data: {
        url: azanUrl,
        muezzin: safeMuezzin,
        prayer: 'Test',
        soundEnabled: safeSound,
      },
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error, statusCode: result.statusCode },
        { status: result.statusCode === 410 ? 410 : 503 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error sending test Web Push:', error);
    return NextResponse.json(
      { ok: false, error: 'Failed to send Web Push test.' },
      { status: 500 }
    );
  }
}
