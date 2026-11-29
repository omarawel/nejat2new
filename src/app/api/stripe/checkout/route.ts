import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken, getAdminFirestore } from '@/lib/firebase-admin';
import {
  getStripeClient,
  getStripeSecretKey,
  resolveDynamicPlanPricing,
  resolveTrustedAppOrigin,
} from '@/lib/stripe-server';
import { isValidBillingInterval, isValidPlanId } from '@/lib/stripe-plans';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const decodedToken = await verifyBearerToken(req.headers.get('authorization'));
    if (!decodedToken) {
      return NextResponse.json(
        { error: 'Authentication required. Please sign in to subscribe.' },
        { status: 401 }
      );
    }

    if (!getStripeSecretKey()) {
      return NextResponse.json(
        { error: 'Stripe is not configured on the server (missing STRIPE_SECRET_KEY).' },
        { status: 503 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const { planId, interval = 'month', locale = 'de' } = body as Record<string, unknown>;

    if (!isValidPlanId(planId)) {
      return NextResponse.json(
        { error: 'Invalid subscription plan selected.' },
        { status: 400 }
      );
    }

    if (!isValidBillingInterval(interval)) {
      return NextResponse.json(
        { error: 'Invalid billing interval. Use "month" or "year".' },
        { status: 400 }
      );
    }

    const safeLocale: 'de' | 'en' = locale === 'en' ? 'en' : 'de';
    const userId = decodedToken.uid;
    const userEmail = decodedToken.email || undefined;

    const stripe = getStripeClient();
    const pricing = await resolveDynamicPlanPricing(planId, interval, safeLocale);
    const origin = resolveTrustedAppOrigin(req);

    // Best-effort lookup of existing Stripe customer ID so returning subscribers stay linked to one customer
    let existingCustomerId: string | undefined;
    try {
      const db = getAdminFirestore();
      const subSnap = await db
        .collection('users')
        .doc(userId)
        .collection('subscriptions')
        .doc('current')
        .get();
      const storedCustomer = subSnap.data()?.stripeCustomerId;
      if (typeof storedCustomer === 'string' && storedCustomer.startsWith('cus_')) {
        existingCustomerId = storedCustomer;
      }
    } catch {
      // Fallback to Stripe email lookup below
    }

    if (!existingCustomerId && userEmail) {
      try {
        const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
        if (customers.data.length > 0) {
          existingCustomerId = customers.data[0].id;
        }
      } catch {
        // Proceed with customer_email if lookup fails
      }
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      locale: safeLocale,
      ...(existingCustomerId
        ? { customer: existingCustomerId }
        : userEmail
          ? { customer_email: userEmail }
          : {}),
      client_reference_id: userId,
      allow_promotion_codes: true,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: pricing.currency,
            unit_amount: pricing.unitAmountCents,
            recurring: {
              interval,
            },
            product_data: {
              name: pricing.productName,
              description: pricing.productDescription,
              metadata: {
                planId,
                interval,
              },
            },
          },
        },
      ],
      metadata: {
        userId,
        planId,
        interval,
      },
      subscription_data: {
        metadata: {
          userId,
          planId,
          interval,
        },
      },
      success_url: `${origin}/profile?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/subscribe?canceled=true`,
    });

    return NextResponse.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (error) {
    console.error('Dynamic Stripe Checkout error:', error);
    const message =
      error instanceof Error ? error.message : 'Failed to create Stripe Checkout session.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
