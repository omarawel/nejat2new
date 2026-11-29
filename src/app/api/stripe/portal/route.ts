import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken, getAdminFirestore } from '@/lib/firebase-admin';
import {
  getStripeClient,
  getStripeSecretKey,
  resolveTrustedAppOrigin,
} from '@/lib/stripe-server';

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

    const userId = decodedToken.uid;
    const userEmail = decodedToken.email || undefined;
    const stripe = getStripeClient();

    let customerId: string | null = null;

    // 1. Check Firestore subscription record first
    try {
      const db = getAdminFirestore();
      const snap = await db
        .collection('users')
        .doc(userId)
        .collection('subscriptions')
        .doc('current')
        .get();
      const stored = snap.data()?.stripeCustomerId;
      if (typeof stored === 'string' && stored.startsWith('cus_')) {
        customerId = stored;
      }
    } catch {
      // Fallback to Stripe customer search by verified email
    }

    // 2. Fallback: look up Stripe customer by verified Firebase email
    if (!customerId && userEmail) {
      const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
      if (customers.data.length > 0) {
        customerId = customers.data[0].id;
      }
    }

    if (!customerId) {
      return NextResponse.json(
        { error: 'No Stripe billing profile found for this account yet.' },
        { status: 404 }
      );
    }

    const origin = resolveTrustedAppOrigin(req);
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${origin}/profile`,
    });

    return NextResponse.json({ url: portalSession.url });
  } catch (error) {
    console.error('Stripe Billing Portal error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to open Stripe Billing Portal.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
