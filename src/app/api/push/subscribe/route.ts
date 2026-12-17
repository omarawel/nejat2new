import { NextRequest, NextResponse } from 'next/server';
import { Timestamp } from 'firebase-admin/firestore';
import { verifyBearerToken, getAdminFirestore } from '@/lib/firebase-admin';
import { sanitizeTopic, validatePushSubscription } from '@/lib/push-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get('authorization'));
    if (!decoded) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { subscription: rawSub, topic: rawTopic } = body as Record<string, unknown>;
    const subscription = validatePushSubscription(rawSub);
    if (!subscription) {
      return NextResponse.json({ error: 'Invalid Web Push subscription.' }, { status: 400 });
    }

    const topic = sanitizeTopic(rawTopic);
    const db = getAdminFirestore();
    await db
      .collection('users')
      .doc(decoded.uid)
      .collection('subscriptionsByTopic')
      .doc(topic)
      .set(
        {
          endpoint: subscription.endpoint,
          expirationTime: subscription.expirationTime ?? null,
          keys: subscription.keys,
          topic,
          enabled: true,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );

    return NextResponse.json({ ok: true, topic });
  } catch (error) {
    console.error('Error saving push subscription:', error);
    return NextResponse.json(
      { error: 'Unable to save push subscription.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get('authorization'));
    if (!decoded) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const topic = sanitizeTopic(searchParams.get('topic'));
    const db = getAdminFirestore();
    await db
      .collection('users')
      .doc(decoded.uid)
      .collection('subscriptionsByTopic')
      .doc(topic)
      .delete();

    return NextResponse.json({ ok: true, topic });
  } catch (error) {
    console.error('Error deleting push subscription:', error);
    return NextResponse.json(
      { error: 'Unable to delete push subscription.' },
      { status: 500 }
    );
  }
}
