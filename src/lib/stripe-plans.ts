export type SubscriptionPlanId = 'supporter' | 'pro' | 'patron';
export type BillingInterval = 'month' | 'year';

export interface DynamicPlanConfig {
  id: SubscriptionPlanId;
  currency: 'eur';
  monthlyAmountCents: number;
  yearlyAmountCents: number;
  aiRequestLimit: number;
  adFree: boolean;
  memorizationTool: boolean;
  quranOffline: boolean;
  earlyAccess: boolean;
  recommended?: boolean;
  names: {
    de: string;
    en: string;
  };
  descriptions: {
    de: string;
    en: string;
  };
}

export const DYNAMIC_STRIPE_PLANS: Record<SubscriptionPlanId, DynamicPlanConfig> = {
  supporter: {
    id: 'supporter',
    currency: 'eur',
    monthlyAmountCents: 299,
    yearlyAmountCents: 2990,
    aiRequestLimit: 15,
    adFree: false,
    memorizationTool: false,
    quranOffline: false,
    earlyAccess: false,
    names: {
      de: 'Nejat Unterstützer',
      en: 'Nejat Supporter',
    },
    descriptions: {
      de: '15 KI-Anfragen pro Monat & Unterstützung der Weiterentwicklung von Nejat.',
      en: '15 AI requests per month & support for the continued development of Nejat.',
    },
  },
  pro: {
    id: 'pro',
    currency: 'eur',
    monthlyAmountCents: 499,
    yearlyAmountCents: 4990,
    aiRequestLimit: 30,
    adFree: true,
    memorizationTool: true,
    quranOffline: true,
    earlyAccess: false,
    recommended: true,
    names: {
      de: 'Nejat Pro',
      en: 'Nejat Pro',
    },
    descriptions: {
      de: '30 KI-Anfragen/Monat, werbefreie Erfahrung, Auswendiglernen-Tool & Koran Offline-Zugriff.',
      en: '30 AI requests/month, ad-free experience, Memorization Tool & Quran Offline Access.',
    },
  },
  patron: {
    id: 'patron',
    currency: 'eur',
    monthlyAmountCents: 999,
    yearlyAmountCents: 9990,
    aiRequestLimit: 75,
    adFree: true,
    memorizationTool: true,
    quranOffline: true,
    earlyAccess: true,
    names: {
      de: 'Nejat Patron',
      en: 'Nejat Patron',
    },
    descriptions: {
      de: '75 KI-Anfragen/Monat, alle Pro-Funktionen, früher Zugriff auf neue Features & direkter Einfluss.',
      en: '75 AI requests/month, all Pro features, early access to new features & direct influence.',
    },
  },
};

export const VALID_PLAN_IDS: readonly SubscriptionPlanId[] = ['supporter', 'pro', 'patron'] as const;
export const VALID_INTERVALS: readonly BillingInterval[] = ['month', 'year'] as const;

export function isValidPlanId(value: unknown): value is SubscriptionPlanId {
  return typeof value === 'string' && (VALID_PLAN_IDS as readonly string[]).includes(value);
}

export function isValidBillingInterval(value: unknown): value is BillingInterval {
  return typeof value === 'string' && (VALID_INTERVALS as readonly string[]).includes(value);
}

export function formatEuroCents(cents: number, locale: 'de' | 'en'): string {
  const amount = cents / 100;
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * Safely parses an admin-configured display price string (e.g. "4,99€/Monat" or "€4.99")
 * into Euro cents. Returns null if unparseable or out of safe bounds (0.50€ – 999.00€).
 */
export function parsePriceStringToCents(priceStr?: string | null): number | null {
  if (!priceStr || typeof priceStr !== 'string') return null;
  const match = priceStr.match(/(\d+(?:[.,]\d{1,2})?)/);
  if (!match) return null;
  const normalized = match[1].replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed)) return null;
  const cents = Math.round(parsed * 100);
  if (cents < 50 || cents > 99900) return null;
  return cents;
}
