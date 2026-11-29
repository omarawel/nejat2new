import { NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import {
  getStripeClient,
  getStripeSecretKey,
  getStripeWebhookSecret,
  syncSubscriptionToFirestore,
} from '@/lib/stripe-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function resolveUserIdForSubscription(
  stripe: Stripe,
  subscription: Stripe.Subscription,
  fallbackUserId?: string | null
): Promise<string | null> {
  if (fallbackUserId) return fallbackUserId;
  if (subscription.metadata?.userId) return subscription.metadata.userId;

  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer?.id;

  if (customerId) {
    try {
      const customer = await stripe.customers.retrieve(customerId);
      if (!customer.deleted && customer.metadata?.userId) {
        return customer.metadata.userId;
      }
    } catch {
      // ignore lookup error
    }
  }

  return null;
}

export async function POST(req: NextRequest) {
  if (!getStripeSecretKey()) {
    return NextResponse.json(
      { error: 'STRIPE_SECRET_KEY is not configured.' },
      { status: 503 }
    );
  }

  const webhookSecret = getStripeWebhookSecret();
  if (!webhookSecret) {
    return NextResponse.json(
      { error: 'STRIPE_WEBHOOK_SECRET is not configured.' },
      { status: 503 }
    );
  }

  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing stripe-signature header.' }, { status: 400 });
  }

  const rawBody = await req.text();
  const stripe = getStripeClient();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid webhook signature';
    console.error('Stripe webhook signature verification failed:', message);
    return NextResponse.json({ error: `Webhook signature verification failed.` }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id || session.metadata?.userId || null;
        const planId = session.metadata?.planId || null;

        if (session.mode === 'subscription' && session.subscription && userId) {
          const subscriptionId =
            typeof session.subscription === 'string'
              ? session.subscription
              : session.subscription.id;
          let subscription = await stripe.subscriptions.retrieve(subscriptionId);

          const needsMetaUpdate =
            subscription.metadata?.userId !== userId ||
            (planId && subscription.metadata?.planId !== planId);

          if (needsMetaUpdate) {
            subscription = await stripe.subscriptions.update(subscription.id, {
              metadata: {
                ...subscription.metadata,
                userId,
                ...(planId ? { planId } : {}),
              },
            });
          }

          // Also store userId on the Stripe Customer for future portal/webhook lookups
          const customerId =
            typeof session.customer === 'string' ? session.customer : session.customer?.id;
          if (customerId) {
            await stripe.customers
              .update(customerId, { metadata: { userId } })
              .catch(() => {});
          }

          await syncSubscriptionToFirestore(userId, subscription, planId);
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = await resolveUserIdForSubscription(stripe, subscription);
        if (userId) {
          await syncSubscriptionToFirestore(userId, subscription);
        }
        break;
      }

      case 'invoice.paid':
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice & {
          subscription?: string | Stripe.Subscription | null;
          parent?: { subscription_details?: { subscription?: string | Stripe.Subscription | null } };
        };
        const subRef =
          invoice.subscription ?? invoice.parent?.subscription_details?.subscription ?? null;
        const subscriptionId = typeof subRef === 'string' ? subRef : subRef?.id ?? null;

        if (subscriptionId) {
          const subscription = await stripe.subscriptions.retrieve(subscriptionId);
          const userId = await resolveUserIdForSubscription(stripe, subscription);
          if (userId) {
            await syncSubscriptionToFirestore(userId, subscription);
          }
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error processing Stripe webhook event:', error);
    return NextResponse.json({ error: 'Webhook handler error.' }, { status: 500 });
  }
}
