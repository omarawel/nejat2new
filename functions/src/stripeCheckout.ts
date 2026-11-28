
import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

const getStripeConfig = async () => {
    const docRef = db.collection('config').doc('apiKeys');
    const doc = await docRef.get();
    if (!doc.exists) {
        throw new functions.https.HttpsError('internal', 'Stripe configuration is not set in Firestore.');
    }
    return doc.data();
};

export const createStripeCheckoutSession = functions.region('us-central1').https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated to create a subscription.'
    );
  }
  
  const userId = context.auth.uid;
  const { priceId } = data;

  if (!priceId) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'The Stripe Price ID is required.'
    );
  }
  
  const config = await getStripeConfig();
  const stripeSecretKey = config?.stripeSecretKey;
  const appUrl = "https://nejatpro.com"; // Hardcoded for stability

  if (!stripeSecretKey) {
    console.error("Stripe secret key is not set in Firestore config.");
    throw new functions.https.HttpsError('internal', 'Stripe secret key is not configured.');
  }

  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2024-06-20', 
  });

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      subscription_data: {
        metadata: { userId: userId }
      },
      client_reference_id: userId,
      success_url: `${appUrl}/profile?success=true`,
      cancel_url: `${appUrl}/subscribe?canceled=true`,
    });

    return { id: session.id };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    console.error('Error creating Stripe Checkout Session:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to create Checkout Session.',
      errorMessage
    );
  }
});
