
import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { initializeApp, getApps } from 'firebase-admin/app';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

const getStripeConfig = async () => {
    const docRef = db.collection('config').doc('apiKeys');
    const docSnap = await docRef.get();
    if (!docSnap.exists()) {
        throw new Error('Stripe configuration not found in Firestore.');
    }
    const data = docSnap.data();
    if (!data?.stripeSecretKey || !data?.stripeWebhookSecret) {
         throw new Error('Stripe keys are missing from Firestore configuration.');
    }
    return {
        secretKey: data.stripeSecretKey,
        webhookSecret: data.stripeWebhookSecret
    };
};

export const stripeWebhook = functions.region('us-central1').https.onRequest(async (request, response) => {
  let config;
  let stripe;
  let endpointSecret;

  try {
      config = await getStripeConfig();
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
    let subscription: Stripe.Subscription | null = null;

    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object as Stripe.Checkout.Session;
            userId = session.client_reference_id; 

            if (session.mode === 'subscription' && session.subscription) {
                if (!userId) break;
                subscription = await stripe.subscriptions.retrieve(session.subscription as string);
                if (subscription.metadata.userId !== userId) {
                    await stripe.subscriptions.update(subscription.id, { metadata: { userId: userId } });
                }
            }
            break;
            
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
             subscription = event.data.object as Stripe.Subscription;
             userId = subscription.metadata.userId;
            break;
    }

    if (subscription && userId) {
        const plan = subscription.items.data[0]?.price;
        const subscriptionData = {
            planId: plan?.metadata?.planId || plan?.lookup_key || 'unknown',
            status: subscription.status,
            current_period_end: Timestamp.fromMillis(subscription.current_period_end * 1000),
            updatedAt: Timestamp.now()
        };
        await db.collection('users').doc(userId).collection('subscriptions').doc('current').set(subscriptionData, { merge: true });
    }
    
    response.status(200).send();
  } catch (err) {
      console.error('Error handling webhook event:', err);
      response.status(500).send('Internal Server Error');
  }
});
