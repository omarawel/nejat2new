
import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin SDK
try {
  initializeApp();
} catch (e) {
  // Errors if already initialized, which is fine.
  console.info("Firebase already initialized.");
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
  // Ensure the user is authenticated.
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
  
  // Get environment configuration dynamically from Firestore
  const config = await getStripeConfig();
  const stripeSecretKey = config?.stripeSecretKey;
  const appUrl = functions.config().app?.url;

  if (!stripeSecretKey) {
    console.error("Stripe secret key is not set in Firestore config.");
    throw new functions.https.HttpsError('internal', 'Stripe secret key is not configured.');
  }
  
  if (!appUrl) {
    console.error("App URL is not set in Firebase functions config.");
    throw new functions.https.HttpsError('internal', 'Application URL is not configured.');
  }

  // Initialize Stripe within the function call
  const stripe = new Stripe(stripeSecretKey, {
    apiVersion: '2024-06-20', 
  });


  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      subscription_data: {
        metadata: {
          userId: userId // Pass the Firebase UID to the subscription metadata
        }
      },
      client_reference_id: userId, // Also pass it as client_reference_id for checkout.session.completed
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
