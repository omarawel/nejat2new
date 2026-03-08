
import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { getFirestore, Timestamp, doc } from 'firebase-admin/firestore';
import { initializeApp } from 'firebase-admin/app';

// Initialize Firebase Admin SDK
try {
  initializeApp();
} catch (e) {
  console.info("Firebase already initialized.");
}

const db = getFirestore();

// Function to get Stripe keys dynamically from Firestore
const getStripeConfig = async () => {
    const docRef = doc(db, 'config', 'apiKeys');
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

  // Handle the event
  try {
    let userId: string | null = null;
    let subscription: Stripe.Subscription | null = null;

    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object as Stripe.Checkout.Session;
            // Get user ID from the session for new subscriptions
            userId = session.client_reference_id; 

            if (session.mode === 'subscription' && session.subscription) {
                if (!userId) {
                    console.error('User ID not found in checkout session:', session.id);
                    break;
                }
                subscription = await stripe.subscriptions.retrieve(session.subscription as string);
                // Important: Ensure the subscription has the userId in metadata for future events
                if (subscription.metadata.userId !== userId) {
                    await stripe.subscriptions.update(subscription.id, { metadata: { userId: userId } });
                }
            }
            break;
            
        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
             subscription = event.data.object as Stripe.Subscription;
             // For recurring events, get userId from the subscription metadata
             userId = subscription.metadata.userId;
            break;
    }

    if (subscription && userId) {
        const plan = subscription.items.data[0]?.price;
        const subscriptionData = {
            planId: plan?.metadata.planId || plan?.lookup_key || 'unknown',
            status: subscription.status,
            current_period_end: Timestamp.fromMillis(subscription.current_period_end * 1000),
        };
        await db.collection('users').doc(userId).collection('subscriptions').doc('current').set(subscriptionData, { merge: true });
    }
    
    // Return a 200 response to acknowledge receipt of the event
    response.status(200).send();
  } catch (err) {
      console.error('Error handling webhook event:', err);
      response.status(500).send('Internal Server Error');
  }
});
