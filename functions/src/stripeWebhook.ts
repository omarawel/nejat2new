import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

const getStripeConfig = async () => {
  const envSecret = process.env.STRIPE_SECRET_KEY?.trim();
  const envWebhook = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (envSecret && envWebhook) {
    return { secretKey: envSecret, webhookSecret: envWebhook };
  }

  const docSnap = await db.collection('config').doc('apiKeys').get();
  const data = docSnap.exists ? docSnap.data() : null;
  const secretKey = envSecret || data?.stripeSecretKey?.trim();
  const webhookSecret = envWebhook || data?.stripeWebhookSecret?.trim();

  if (!secretKey || !webhookSecret) {
    throw new Error('Stripe secret key or webhook secret is not configured.');
  }

  return { secretKey, webhookSecret };
};

const extractPlanId = (subscription: Stripe.Subscription, fallbackPlanId?: string | null): string => {
  const price = subscription.items.data[0]?.price;
  if (subscription.metadata?.planId) return subscription.metadata.planId;
  if (fallbackPlanId) return fallbackPlanId;
  if (price?.metadata?.planId) return price.metadata.planId;
  if (price?.lookup_key) return price.lookup_key;

  const amount = price?.unit_amount;
  if (amount === 299 || amount === 2990) return 'supporter';
  if (amount === 499 || amount === 4990) return 'pro';
  if (amount === 999 || amount === 9990) return 'patron';
  return 'pro';
};

export const stripeWebhook = functions.region('us-central1').https.onRequest(async (request, response) => {
  let stripe: Stripe;
  let endpointSecret: string;

  try {
    const config = await getStripeConfig();
    stripe = new Stripe(config.secretKey, {
      apiVersion: '2024-06-20',
    });
    endpointSecret = config.webhookSecret;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Stripe configuration error';
    console.error(message);
    response.status(500).send(message);
    return;
  }

  const sig = request.headers['stripe-signature'];
  let event: Stripe.Event;

  try {
    if (!sig) {
      throw new Error('No Stripe signature found!');
    }
    event = stripe.webhooks.constructEvent(request.rawBody, sig, endpointSecret);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'An unknown error occurred';
    console.error('Webhook signature verification failed.', message);
    response.status(400).send(`Webhook Error: ${message}`);
    return;
  }

  try {
    let userId: string | null = null;
    let planIdFallback: string | null = null;
    let subscription: Stripe.Subscription | null = null;

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        userId = session.client_reference_id || session.metadata?.userId || null;
        planIdFallback = session.metadata?.planId || null;

        if (session.mode === 'subscription' && session.subscription && userId) {
          subscription = await stripe.subscriptions.retrieve(session.subscription as string);
          if (
            subscription.metadata?.userId !== userId ||
            (planIdFallback && subscription.metadata?.planId !== planIdFallback)
          ) {
            subscription = await stripe.subscriptions.update(subscription.id, {
              metadata: {
                ...subscription.metadata,
                userId,
                ...(planIdFallback ? { planId: planIdFallback } : {}),
              },
            });
          }
        }
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        subscription = event.data.object as Stripe.Subscription;
        userId = subscription.metadata?.userId || null;
        break;
      }

      case 'invoice.paid':
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const subId = typeof invoice.subscription === 'string' ? invoice.subscription : invoice.subscription?.id;
        if (subId) {
          subscription = await stripe.subscriptions.retrieve(subId);
          userId = subscription.metadata?.userId || null;
        }
        break;
      }
    }

    if (subscription && userId) {
      const price = subscription.items.data[0]?.price;
      const interval = price?.recurring?.interval === 'year' ? 'year' : 'month';
      const customerId =
        typeof subscription.customer === 'string'
          ? subscription.customer
          : subscription.customer?.id || null;

      const subscriptionData = {
        planId: extractPlanId(subscription, planIdFallback),
        status: subscription.status,
        interval,
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscription.id,
        cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
        current_period_end: Timestamp.fromMillis(subscription.current_period_end * 1000),
        updatedAt: Timestamp.now(),
      };
      await db
        .collection('users')
        .doc(userId)
        .collection('subscriptions')
        .doc('current')
        .set(subscriptionData, { merge: true });
    }

    response.status(200).send({ received: true });
  } catch (err) {
    console.error('Error handling webhook event:', err);
    response.status(500).send('Internal Server Error');
  }
});
