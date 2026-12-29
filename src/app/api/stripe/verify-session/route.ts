import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken } from '@/lib/firebase-admin';
import {
  extractPlanIdFromSubscription,
  getStripeClient,
  getStripeSecretKey,
  getSubscriptionPeriodEndUnix,
  syncSubscriptionToFirestore,
} from '@/lib/stripe-server';
import { sendSubscriptionActivatedEmails } from '@/lib/email-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const decodedToken = await verifyBearerToken(req.headers.get('authorization'));
    if (!decodedToken) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    if (!getStripeSecretKey()) {
      return NextResponse.json(
        { error: 'Stripe is not configured on the server.' },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    const sessionId =
      body && typeof body === 'object' && typeof (body as Record<string, unknown>).sessionId === 'string'
        ? ((body as Record<string, unknown>).sessionId as string).trim()
        : '';

    if (!sessionId || !sessionId.startsWith('cs_') || sessionId.length > 200) {
      return NextResponse.json({ error: 'Invalid Checkout Session ID.' }, { status: 400 });
    }

    const stripe = getStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['subscription'],
    });

    const ownerUid = session.client_reference_id || session.metadata?.userId;
    if (ownerUid !== decodedToken.uid) {
      return NextResponse.json(
        { error: 'This checkout session does not belong to the authenticated user.' },
        { status: 403 }
      );
    }

    if (session.payment_status !== 'paid' && session.status !== 'complete') {
      return NextResponse.json(
        { verified: false, status: session.status, paymentStatus: session.payment_status },
        { status: 200 }
      );
    }

    const subObj = session.subscription;
    if (!subObj) {
      return NextResponse.json({ verified: true, planId: session.metadata?.planId || null });
    }

    const subscription =
      typeof subObj === 'string' ? await stripe.subscriptions.retrieve(subObj) : subObj;

    const fallbackPlanId = session.metadata?.planId || null;
    const planId = extractPlanIdFromSubscription(subscription, fallbackPlanId);
    const periodEndUnix = getSubscriptionPeriodEndUnix(subscription);

    let syncedToFirestore = false;
    try {
      const synced = await syncSubscriptionToFirestore(decodedToken.uid, subscription, fallbackPlanId);
      syncedToFirestore = true;
      if ((subscription.status === 'active' || subscription.status === 'trialing') && decodedToken.email) {
        try {
          await sendSubscriptionActivatedEmails({
            userId: decodedToken.uid,
            email: decodedToken.email,
            name: typeof decodedToken.name === 'string' ? decodedToken.name : null,
            planId: synced.planId,
            interval: synced.interval,
            periodKey: `${subscription.id}_${periodEndUnix}`,
          });
        } catch (mailErr) {
          console.warn('verify-session email trigger skipped:', mailErr);
        }
      }
    } catch (syncErr) {
      console.warn(
        'Could not write subscription from verify-session (webhook will handle sync):',
        syncErr instanceof Error ? syncErr.message : syncErr
      );
    }

    return NextResponse.json({
      verified: true,
      syncedToFirestore,
      subscription: {
        planId,
        status: subscription.status,
        currentPeriodEnd: periodEndUnix * 1000,
      },
    });
  } catch (error) {
    console.error('Stripe verify-session error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to verify checkout session.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
