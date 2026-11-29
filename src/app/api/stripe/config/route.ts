import { NextResponse } from 'next/server';
import { getStripeEnvStatus } from '@/lib/stripe-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getStripeEnvStatus();
  return NextResponse.json({
    dynamicCheckoutReady: status.hasSecretKey,
    webhookReady: status.hasWebhookSecret,
    publishableKeyReady: status.hasPublishableKey,
    publishableKey: status.publishableKey,
  });
}
