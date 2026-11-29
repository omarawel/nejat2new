import * as functions from 'firebase-functions';
import Stripe from 'stripe';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

type PlanId = 'supporter' | 'pro' | 'patron';
type BillingInterval = 'month' | 'year';

const DYNAMIC_PLANS: Record<
  PlanId,
  { monthlyCents: number; yearlyCents: number; names: { de: string; en: string }; descriptions: { de: string; en: string } }
> = {
  supporter: {
    monthlyCents: 299,
    yearlyCents: 2990,
    names: { de: 'Nejat Unterstützer', en: 'Nejat Supporter' },
    descriptions: {
      de: '15 KI-Anfragen pro Monat & Unterstützung der Weiterentwicklung von Nejat.',
      en: '15 AI requests per month & support for the continued development of Nejat.',
    },
  },
  pro: {
    monthlyCents: 499,
    yearlyCents: 4990,
    names: { de: 'Nejat Pro', en: 'Nejat Pro' },
    descriptions: {
      de: '30 KI-Anfragen/Monat, werbefreie Erfahrung, Auswendiglernen-Tool & Koran Offline-Zugriff.',
      en: '30 AI requests/month, ad-free experience, Memorization Tool & Quran Offline Access.',
    },
  },
  patron: {
    monthlyCents: 999,
    yearlyCents: 9990,
    names: { de: 'Nejat Patron', en: 'Nejat Patron' },
    descriptions: {
      de: '75 KI-Anfragen/Monat, alle Pro-Funktionen, früher Zugriff auf neue Features & direkter Einfluss.',
      en: '75 AI requests/month, all Pro features, early access to new features & direct influence.',
    },
  },
};

const getStripeSecretKey = async (): Promise<string> => {
  const envKey = process.env.STRIPE_SECRET_KEY?.trim();
  if (envKey) return envKey;

  const docSnap = await db.collection('config').doc('apiKeys').get();
  const key = docSnap.exists ? docSnap.data()?.stripeSecretKey : null;
  if (!key) {
    throw new functions.https.HttpsError('internal', 'STRIPE_SECRET_KEY is not configured.');
  }
  return String(key).trim();
};

export const createStripeCheckoutSession = functions
  .region('us-central1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated to create a subscription.'
      );
    }

    const userId = context.auth.uid;
    const userEmail = context.auth.token?.email;
    const rawPlanId = data?.planId as string | undefined;
    const rawInterval = (data?.interval as string | undefined) || 'month';
    const locale: 'de' | 'en' = data?.locale === 'en' ? 'en' : 'de';

    if (!rawPlanId || !(rawPlanId in DYNAMIC_PLANS)) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'A valid planId ("supporter", "pro", or "patron") is required.'
      );
    }

    const planId = rawPlanId as PlanId;
    const interval: BillingInterval = rawInterval === 'year' ? 'year' : 'month';
    const plan = DYNAMIC_PLANS[planId];
    const unitAmount = interval === 'year' ? plan.yearlyCents : plan.monthlyCents;

    const stripeSecretKey = await getStripeSecretKey();
    const appUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://nejatpro.com';

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2024-06-20',
    });

    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        locale,
        ...(userEmail ? { customer_email: userEmail } : {}),
        allow_promotion_codes: true,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'eur',
              unit_amount: unitAmount,
              recurring: { interval },
              product_data: {
                name: plan.names[locale],
                description: plan.descriptions[locale],
                metadata: { planId, interval },
              },
            },
          },
        ],
        metadata: { userId, planId, interval },
        subscription_data: {
          metadata: { userId, planId, interval },
        },
        client_reference_id: userId,
        success_url: `${appUrl}/profile?success=true&session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${appUrl}/subscribe?canceled=true`,
      });

      return { id: session.id, url: session.url };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      console.error('Error creating dynamic Stripe Checkout Session:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Failed to create Checkout Session.',
        errorMessage
      );
    }
  });
