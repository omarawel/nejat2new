import Stripe from 'stripe';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from './firebase-admin';
import {
  DYNAMIC_STRIPE_PLANS,
  parsePriceStringToCents,
  type BillingInterval,
  type SubscriptionPlanId,
} from './stripe-plans';

export interface StripeEnvStatus {
  hasSecretKey: boolean;
  hasWebhookSecret: boolean;
  hasPublishableKey: boolean;
  publishableKey: string | null;
}

export function getStripeSecretKey(): string | null {
  const key =
    process.env.STRIPE_SECRET_KEY ||
    process.env.STRIPE_API_KEY ||
    process.env.STRIPE_SECRET ||
    null;
  return key ? key.trim() : null;
}

export function getStripeWebhookSecret(): string | null {
  const secret =
    process.env.STRIPE_WEBHOOK_SECRET ||
    process.env.STRIPE_WEBHOOK ||
    process.env.STRIPE_SIGNING_SECRET ||
    null;
  return secret ? secret.trim() : null;
}

export function getStripePublishableKey(): string | null {
  const key =
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
    process.env.STRIPE_PUBLISHABLE_KEY ||
    process.env.STRIPE_PUBLIC_KEY ||
    process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY ||
    null;
  return key ? key.trim() : null;
}

export function getStripeEnvStatus(): StripeEnvStatus {
  const publishableKey = getStripePublishableKey();
  return {
    hasSecretKey: Boolean(getStripeSecretKey()),
    hasWebhookSecret: Boolean(getStripeWebhookSecret()),
    hasPublishableKey: Boolean(publishableKey),
    publishableKey,
  };
}

let cachedStripeClient: Stripe | null = null;
let cachedSecretKey: string | null = null;

export function getStripeClient(): Stripe {
  const secretKey = getStripeSecretKey();
  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY is not configured in environment variables.');
  }
  if (!cachedStripeClient || cachedSecretKey !== secretKey) {
    cachedStripeClient = new Stripe(secretKey);
    cachedSecretKey = secretKey;
  }
  return cachedStripeClient;
}

/**
 * Resolves a safe, trusted application base URL for Stripe return URLs.
 * Never trusts arbitrary client-provided redirect URLs.
 */
export function resolveTrustedAppOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const originHeader = request.headers.get('origin')?.trim();
  const forwardedHost = request.headers.get('x-forwarded-host')?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.trim() || 'https';
  const hostHeader = request.headers.get('host')?.trim();

  const candidates = [
    originHeader,
    forwardedHost ? `${forwardedProto}://${forwardedHost}` : null,
    hostHeader ? `${hostHeader.includes('localhost') || hostHeader.startsWith('127.') ? 'http' : 'https'}://${hostHeader}` : null,
    configured,
    'https://nejatpro.com',
  ].filter((c): c is string => Boolean(c));

  for (const candidate of candidates) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
      const host = parsed.hostname.toLowerCase();
      const isAllowed =
        host === 'nejatpro.com' ||
        host === 'www.nejatpro.com' ||
        host.endsWith('.nejatpro.com') ||
        host.endsWith('.run.app') ||
        host.endsWith('.hosted.app') ||
        host.endsWith('.web.app') ||
        host.endsWith('.firebaseapp.com') ||
        host === 'localhost' ||
        host === '127.0.0.1';
      if (isAllowed) {
        return parsed.origin;
      }
    } catch {
      continue;
    }
  }

  return 'https://nejatpro.com';
}

/**
 * Resolves dynamic checkout amount & labels on the server.
 * Reads optional admin price override from Firestore `subscriptionPlans/{planId}`
 * while strictly falling back to the canonical DYNAMIC_STRIPE_PLANS catalog.
 */
export async function resolveDynamicPlanPricing(
  planId: SubscriptionPlanId,
  interval: BillingInterval,
  locale: 'de' | 'en'
): Promise<{
  unitAmountCents: number;
  currency: 'eur';
  productName: string;
  productDescription: string;
}> {
  const canonical = DYNAMIC_STRIPE_PLANS[planId];
  let unitAmountCents =
    interval === 'year' ? canonical.yearlyAmountCents : canonical.monthlyAmountCents;
  let productName = canonical.names[locale];
  let productDescription = canonical.descriptions[locale];

  // Optionally read admin-customized display price from Firestore (best-effort; never fails checkout)
  try {
    const db = getAdminFirestore();
    const snap = await db.collection('subscriptionPlans').doc(planId).get();
    if (snap.exists) {
      const data = snap.data();
      if (data?.active !== false) {
        if (typeof data?.name === 'string' && data.name.trim().length >= 2 && data.name.trim().length <= 80) {
          productName = data.name.trim();
        }
        if (typeof data?.description === 'string' && data.description.trim().length > 0 && data.description.trim().length <= 300) {
          productDescription = data.description.trim();
        }
        const parsedMonthlyCents = parsePriceStringToCents(data?.price);
        if (parsedMonthlyCents !== null) {
          unitAmountCents = interval === 'year' ? parsedMonthlyCents * 10 : parsedMonthlyCents;
        }
      }
    }
  } catch {
    // Fallback cleanly to canonical server catalog when preview IAM is not granted
  }

  return {
    unitAmountCents,
    currency: canonical.currency,
    productName,
    productDescription,
  };
}

export interface SyncedSubscriptionPayload {
  planId: string;
  status: string;
  interval: BillingInterval;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string;
  cancelAtPeriodEnd: boolean;
  current_period_end: Timestamp;
  updatedAt: Timestamp;
}

export function extractPlanIdFromSubscription(
  subscription: Stripe.Subscription,
  fallbackPlanId?: string | null
): string {
  const firstItem = subscription.items.data[0];
  const price = firstItem?.price;
  const fromSubMeta = subscription.metadata?.planId;
  const fromPriceMeta = price?.metadata?.planId;
  const fromLookup = price?.lookup_key;

  if (fromSubMeta) return fromSubMeta;
  if (fallbackPlanId) return fallbackPlanId;
  if (fromPriceMeta) return fromPriceMeta;
  if (fromLookup) return fromLookup;

  // Infer from unit_amount as a last-resort safety net
  const amount = price?.unit_amount;
  if (amount === 299 || amount === 2990) return 'supporter';
  if (amount === 499 || amount === 4990) return 'pro';
  if (amount === 999 || amount === 9990) return 'patron';
  return 'pro';
}

export function getSubscriptionPeriodEndUnix(subscription: Stripe.Subscription): number {
  const firstItem = subscription.items.data[0] as unknown as { current_period_end?: number } | undefined;
  const topLevel = (subscription as unknown as { current_period_end?: number }).current_period_end;
  return firstItem?.current_period_end ?? topLevel ?? Math.floor(Date.now() / 1000) + 30 * 86400;
}

export async function syncSubscriptionToFirestore(
  userId: string,
  subscription: Stripe.Subscription,
  fallbackPlanId?: string | null
): Promise<SyncedSubscriptionPayload> {
  const firstItem = subscription.items.data[0];
  const rawInterval = firstItem?.price?.recurring?.interval;
  const interval: BillingInterval = rawInterval === 'year' ? 'year' : 'month';
  const periodEndUnix = getSubscriptionPeriodEndUnix(subscription);
  const customerId =
    typeof subscription.customer === 'string'
      ? subscription.customer
      : subscription.customer?.id ?? null;

  const payload: SyncedSubscriptionPayload = {
    planId: extractPlanIdFromSubscription(subscription, fallbackPlanId),
    status: subscription.status,
    interval,
    stripeCustomerId: customerId,
    stripeSubscriptionId: subscription.id,
    cancelAtPeriodEnd: Boolean(subscription.cancel_at_period_end),
    current_period_end: Timestamp.fromMillis(periodEndUnix * 1000),
    updatedAt: Timestamp.now(),
  };

  const db = getAdminFirestore();
  await db
    .collection('users')
    .doc(userId)
    .collection('subscriptions')
    .doc('current')
    .set(payload, { merge: true });

  return payload;
}
