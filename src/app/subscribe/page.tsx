'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Check, CreditCard, Loader2, Sparkles, X, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLanguage } from '@/components/language-provider';
import { useToast } from '@/hooks/use-toast';
import { useSubscription } from '@/hooks/use-subscription';
import { getActiveSubscriptionPlansOnce, type SubscriptionPlan } from '@/lib/subscriptions';
import {
  DYNAMIC_STRIPE_PLANS,
  formatEuroCents,
  parsePriceStringToCents,
  type BillingInterval,
  type SubscriptionPlanId,
} from '@/lib/stripe-plans';

const content = {
  de: {
    pageTitle: 'Wähle deinen Plan',
    pageDescription:
      'Schalte mit Nejat Pro exklusive KI-Funktionen und eine werbefreie Erfahrung frei und unterstütze die Weiterentwicklung der App.',
    monthly: 'Monatlich',
    yearly: 'Jährlich',
    saveYearly: '2 Monate gratis',
    perMonth: '/ Monat',
    perYear: '/ Jahr',
    free: 'Kostenlos',
    supporter: 'Unterstützer',
    pro: 'Pro',
    patron: 'Patron',
    recommended: 'Beliebt',
    currentPlan: 'Aktueller Plan',
    createAccount: 'Konto erstellen',
    alreadyRegistered: 'Aktiver Basis-Zugang',
    choosePlan: 'Plan wählen',
    getStarted: 'Jetzt abonnieren',
    redirecting: 'Weiterleitung zu Stripe...',
    manageBilling: 'Abo & Zahlungen verwalten',
    openingPortal: 'Portal wird geöffnet...',
    loginRequiredTitle: 'Anmeldung erforderlich',
    loginRequiredDesc: 'Bitte melde dich an, um ein Abonnement abzuschließen.',
    canceledTitle: 'Zahlung abgebrochen',
    canceledDesc: 'Der Bezahlvorgang wurde abgebrochen. Es wurden keine Gebühren berechnet.',
    checkoutErrorTitle: 'Checkout fehlgeschlagen',
    checkoutErrorFallback: 'Die Stripe-Zahlungssitzung konnte nicht gestartet werden.',
    portalErrorTitle: 'Billing-Portal nicht verfügbar',
    allFreeFeatures: 'Alle kostenlosen Features, plus:',
    allSupporterFeatures: 'Alle Unterstützer-Features, plus:',
    allProFeatures: 'Alle Pro-Features, plus:',
    directInfluence: 'Direkter Einfluss auf die Entwicklung',
    secureNote: 'Sichere dynamische Abo-Zahlung über Stripe. Jederzeit kündbar.',
    compareTitle: 'Vergleiche die Pläne',
    compareDescription: 'Finde den perfekten Plan für deine Bedürfnisse.',
    feature: 'Feature',
    featuresData: [
      { key: 'quran_hadith_access', text: 'Vollständiger Koran & Hadith-Zugriff' },
      { key: 'basic_tools', text: 'Grundlegende Tools (Qibla, Gebetszeiten etc.)' },
      { key: 'ai_requests', text: 'KI-Anfragen / Monat' },
      { key: 'ad_free', text: 'Werbefreie Erfahrung' },
      { key: 'memorization_tool', text: 'Auswendiglernen-Tool' },
      { key: 'quran_offline', text: 'Koran Offline-Zugriff' },
      { key: 'early_access', text: 'Früher Zugriff auf neue Features' },
      { key: 'support_dev', text: 'Entwicklung unterstützen' },
    ],
  },
  en: {
    pageTitle: 'Choose Your Plan',
    pageDescription:
      'Unlock exclusive AI features and an ad-free experience with Nejat Pro, and support the continued development of the app.',
    monthly: 'Monthly',
    yearly: 'Yearly',
    saveYearly: '2 months free',
    perMonth: '/ month',
    perYear: '/ year',
    free: 'Free',
    supporter: 'Supporter',
    pro: 'Pro',
    patron: 'Patron',
    recommended: 'Recommended',
    currentPlan: 'Current Plan',
    createAccount: 'Create Account',
    alreadyRegistered: 'Active Free Tier',
    choosePlan: 'Choose Plan',
    getStarted: 'Subscribe Now',
    redirecting: 'Redirecting to Stripe...',
    manageBilling: 'Manage Subscription & Billing',
    openingPortal: 'Opening portal...',
    loginRequiredTitle: 'Sign in required',
    loginRequiredDesc: 'Please sign in to start a subscription.',
    canceledTitle: 'Checkout canceled',
    canceledDesc: 'Your checkout session was canceled. No charges were made.',
    checkoutErrorTitle: 'Checkout failed',
    checkoutErrorFallback: 'Could not start the Stripe Checkout session.',
    portalErrorTitle: 'Billing Portal unavailable',
    allFreeFeatures: 'All free features, plus:',
    allSupporterFeatures: 'All Supporter features, plus:',
    allProFeatures: 'All Pro features, plus:',
    directInfluence: 'Direct influence on development',
    secureNote: 'Secure dynamic subscription checkout powered by Stripe. Cancel anytime.',
    compareTitle: 'Compare Plans',
    compareDescription: 'Find the perfect plan for your needs.',
    feature: 'Feature',
    featuresData: [
      { key: 'quran_hadith_access', text: 'Full Quran & Hadith Access' },
      { key: 'basic_tools', text: 'Basic Tools (Qibla, Prayer Times, etc.)' },
      { key: 'ai_requests', text: 'AI Requests / Month' },
      { key: 'ad_free', text: 'Ad-free Experience' },
      { key: 'memorization_tool', text: 'Memorization Tool' },
      { key: 'quran_offline', text: 'Quran Offline Access' },
      { key: 'early_access', text: 'Early Access to New Features' },
      { key: 'support_dev', text: 'Support Development' },
    ],
  },
};

const planFeatureValues: Record<string, Record<string, string | number | boolean>> = {
  Free: {
    quran_hadith_access: true,
    basic_tools: true,
    ai_requests: 3,
    ad_free: false,
    memorization_tool: false,
    quran_offline: false,
    early_access: false,
    support_dev: false,
  },
  Supporter: {
    quran_hadith_access: true,
    basic_tools: true,
    ai_requests: 15,
    ad_free: false,
    memorization_tool: false,
    quran_offline: false,
    early_access: false,
    support_dev: true,
  },
  Pro: {
    quran_hadith_access: true,
    basic_tools: true,
    ai_requests: 30,
    ad_free: true,
    memorization_tool: true,
    quran_offline: true,
    early_access: false,
    support_dev: true,
  },
  Patron: {
    quran_hadith_access: true,
    basic_tools: true,
    ai_requests: 75,
    ad_free: true,
    memorization_tool: true,
    quran_offline: true,
    early_access: true,
    support_dev: true,
  },
};

const Feature = ({
  text,
  isIncluded,
  value,
}: {
  text: string;
  isIncluded: boolean;
  value?: string | number | boolean;
}) => (
  <li className="flex items-start gap-2">
    {isIncluded ? (
      <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
    ) : (
      <X className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
    )}
    <span className={cn(!isIncluded && 'text-muted-foreground')}>{text}</span>
    {value !== undefined && <span className="ml-auto font-semibold">{value}</span>}
  </li>
);

interface PlanFeature {
  key: string;
  text: string;
  included: boolean;
  value?: string | number | boolean;
}

interface PlanCardProps {
  planId?: SubscriptionPlanId;
  name: string;
  price: string;
  intervalLabel?: string;
  features: PlanFeature[];
  buttonText: string;
  buttonVariant: 'default' | 'outline';
  isRecommended?: boolean;
  recommendedLabel?: string;
  isCurrentPlan?: boolean;
  currentPlanLabel?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  onSelect: () => void;
}

const PlanCard: React.FC<PlanCardProps> = ({
  name,
  price,
  intervalLabel,
  features,
  buttonText,
  buttonVariant,
  isRecommended,
  recommendedLabel,
  isCurrentPlan,
  currentPlanLabel,
  isLoading,
  loadingLabel,
  disabled,
  onSelect,
}) => (
  <Card
    className={cn(
      'flex flex-col relative',
      isRecommended && 'border-primary border-2 shadow-lg',
      isCurrentPlan && 'ring-2 ring-green-500/60'
    )}
  >
    {(isRecommended || isCurrentPlan) && (
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex gap-2">
        {isCurrentPlan ? (
          <Badge className="bg-green-600 hover:bg-green-600 text-white whitespace-nowrap">
            {currentPlanLabel}
          </Badge>
        ) : (
          <Badge className="whitespace-nowrap">
            <Sparkles className="h-3 w-3 mr-1" />
            {recommendedLabel}
          </Badge>
        )}
      </div>
    )}
    <CardHeader className="text-center pt-7">
      <CardTitle className={cn('text-2xl', isRecommended && 'text-primary')}>{name}</CardTitle>
      <CardDescription className="pt-2">
        <span className="text-4xl font-bold text-foreground">{price}</span>
        {intervalLabel && (
          <span className="text-sm font-normal text-muted-foreground ml-1">{intervalLabel}</span>
        )}
      </CardDescription>
    </CardHeader>
    <CardContent className="flex-grow">
      <ul className="space-y-3 text-left text-sm">
        {features.map((feature) => (
          <Feature
            key={feature.key}
            text={feature.text}
            isIncluded={feature.included}
            value={feature.value}
          />
        ))}
      </ul>
    </CardContent>
    <CardFooter>
      <Button
        onClick={onSelect}
        className="w-full"
        variant={buttonVariant}
        disabled={disabled || isLoading}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {loadingLabel}
          </>
        ) : (
          buttonText
        )}
      </Button>
    </CardFooter>
  </Card>
);

function SubscribePageContent() {
  const { language } = useLanguage();
  const c = content[language];
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [user] = useAuthState(auth);
  const { subscription, isActive } = useSubscription();

  const [interval, setInterval] = useState<BillingInterval>('month');
  const [loadingPlan, setLoadingPlan] = useState<SubscriptionPlanId | null>(null);
  const [openingPortal, setOpeningPortal] = useState(false);
  const [firestorePlans, setFirestorePlans] = useState<SubscriptionPlan[]>([]);

  const wasCanceled = searchParams.get('canceled') === 'true';

  useEffect(() => {
    let mounted = true;
    getActiveSubscriptionPlansOnce()
      .then((plans) => {
        if (mounted) setFirestorePlans(plans);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const getDynamicAmountCents = (planId: SubscriptionPlanId): number => {
    const canonical = DYNAMIC_STRIPE_PLANS[planId];
    const override = firestorePlans.find((p) => p.id === planId);
    const parsedMonthly = parsePriceStringToCents(override?.price);
    if (parsedMonthly !== null) {
      return interval === 'year' ? parsedMonthly * 10 : parsedMonthly;
    }
    return interval === 'year' ? canonical.yearlyAmountCents : canonical.monthlyAmountCents;
  };

  const handleStartDynamicCheckout = async (planId: SubscriptionPlanId) => {
    if (!user) {
      toast({
        title: c.loginRequiredTitle,
        description: c.loginRequiredDesc,
      });
      router.push('/login?redirect=/subscribe');
      return;
    }

    setLoadingPlan(planId);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          planId,
          interval,
          locale: language,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || c.checkoutErrorFallback);
      }

      // Redirect to dynamic Stripe Checkout page
      if (typeof window !== 'undefined') {
        if (window.top && window.top !== window.self) {
          try {
            window.top.location.href = data.url;
            return;
          } catch {
            // Fall through to current window navigation if cross-origin top frame blocks assignment
          }
        }
        window.location.href = data.url;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : c.checkoutErrorFallback;
      toast({
        variant: 'destructive',
        title: c.checkoutErrorTitle,
        description: message,
      });
      setLoadingPlan(null);
    }
  };

  const handleOpenBillingPortal = async () => {
    if (!user) return;
    setOpeningPortal(true);
    try {
      const idToken = await user.getIdToken();
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await response.json();
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || c.checkoutErrorFallback);
      }
      window.location.href = data.url;
    } catch (error) {
      const message = error instanceof Error ? error.message : c.checkoutErrorFallback;
      toast({
        variant: 'destructive',
        title: c.portalErrorTitle,
        description: message,
      });
      setOpeningPortal(false);
    }
  };

  const getFeaturesForPlan = (planName: keyof typeof planFeatureValues): PlanFeature[] => {
    const planValues = planFeatureValues[planName];
    const features: PlanFeature[] = c.featuresData.map((feature) => ({
      key: feature.key,
      text: feature.text,
      included: !!planValues[feature.key],
      value: typeof planValues[feature.key] === 'number' ? planValues[feature.key] : undefined,
    }));

    if (planName === 'Supporter') {
      return [
        { text: c.allFreeFeatures, included: true, key: 'desc_free' },
        ...features.filter((f) => !planFeatureValues['Free'][f.key] && f.included),
      ];
    }
    if (planName === 'Pro') {
      return [
        { text: c.allSupporterFeatures, included: true, key: 'desc_supporter' },
        ...features.filter((f) => !planFeatureValues['Supporter'][f.key] && f.included),
      ];
    }
    if (planName === 'Patron') {
      return [
        { text: c.allProFeatures, included: true, key: 'desc_pro' },
        { key: 'influence', text: c.directInfluence, included: true },
        ...features.filter((f) => !planFeatureValues['Pro'][f.key] && f.included),
      ];
    }
    return features;
  };

  const intervalLabel = interval === 'year' ? c.perYear : c.perMonth;

  const plans: PlanCardProps[] = [
    {
      name: c.free,
      price: formatEuroCents(0, language),
      intervalLabel,
      features: getFeaturesForPlan('Free'),
      buttonText: user ? c.alreadyRegistered : c.createAccount,
      buttonVariant: 'outline',
      disabled: Boolean(user),
      onSelect: () => router.push('/signup'),
    },
    {
      planId: 'supporter',
      name: c.supporter,
      price: formatEuroCents(getDynamicAmountCents('supporter'), language),
      intervalLabel,
      features: getFeaturesForPlan('Supporter'),
      buttonText:
        isActive && subscription?.planId === 'supporter' ? c.manageBilling : c.choosePlan,
      buttonVariant: 'outline',
      isCurrentPlan: isActive && subscription?.planId === 'supporter',
      currentPlanLabel: c.currentPlan,
      isLoading:
        loadingPlan === 'supporter' ||
        (openingPortal && isActive && subscription?.planId === 'supporter'),
      loadingLabel:
        isActive && subscription?.planId === 'supporter' ? c.openingPortal : c.redirecting,
      onSelect: () =>
        isActive && subscription?.planId === 'supporter'
          ? handleOpenBillingPortal()
          : handleStartDynamicCheckout('supporter'),
    },
    {
      planId: 'pro',
      name: c.pro,
      price: formatEuroCents(getDynamicAmountCents('pro'), language),
      intervalLabel,
      isRecommended: true,
      recommendedLabel: c.recommended,
      features: getFeaturesForPlan('Pro'),
      buttonText: isActive && subscription?.planId === 'pro' ? c.manageBilling : c.getStarted,
      buttonVariant: 'default',
      isCurrentPlan: isActive && subscription?.planId === 'pro',
      currentPlanLabel: c.currentPlan,
      isLoading:
        loadingPlan === 'pro' || (openingPortal && isActive && subscription?.planId === 'pro'),
      loadingLabel:
        isActive && subscription?.planId === 'pro' ? c.openingPortal : c.redirecting,
      onSelect: () =>
        isActive && subscription?.planId === 'pro'
          ? handleOpenBillingPortal()
          : handleStartDynamicCheckout('pro'),
    },
    {
      planId: 'patron',
      name: c.patron,
      price: formatEuroCents(getDynamicAmountCents('patron'), language),
      intervalLabel,
      features: getFeaturesForPlan('Patron'),
      buttonText: isActive && subscription?.planId === 'patron' ? c.manageBilling : c.choosePlan,
      buttonVariant: 'outline',
      isCurrentPlan: isActive && subscription?.planId === 'patron',
      currentPlanLabel: c.currentPlan,
      isLoading:
        loadingPlan === 'patron' ||
        (openingPortal && isActive && subscription?.planId === 'patron'),
      loadingLabel:
        isActive && subscription?.planId === 'patron' ? c.openingPortal : c.redirecting,
      onSelect: () =>
        isActive && subscription?.planId === 'patron'
          ? handleOpenBillingPortal()
          : handleStartDynamicCheckout('patron'),
    },
  ];

  const planNames = {
    de: ['Kostenlos', 'Unterstützer', 'Pro', 'Patron'],
    en: ['Free', 'Supporter', 'Pro', 'Patron'],
  };

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
      <div className="max-w-5xl mx-auto text-center mb-4 sm:mb-6">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{c.pageTitle}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
          {c.pageDescription}
        </p>

        {/* Monthly / Yearly dynamic billing toggle */}
        <div className="inline-flex items-center rounded-lg border bg-muted/50 p-1 gap-1">
          <Button
            type="button"
            size="sm"
            variant={interval === 'month' ? 'default' : 'ghost'}
            onClick={() => setInterval('month')}
          >
            {c.monthly}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={interval === 'year' ? 'default' : 'ghost'}
            onClick={() => setInterval('year')}
            className="gap-2"
          >
            <span>{c.yearly}</span>
            <Badge variant="secondary" className="text-xs font-semibold">
              {c.saveYearly}
            </Badge>
          </Button>
        </div>

        {isActive && (
          <div className="mt-5">
            <Button
              variant="outline"
              size="sm"
              onClick={handleOpenBillingPortal}
              disabled={openingPortal}
            >
              {openingPortal ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="mr-2 h-4 w-4" />
              )}
              {openingPortal ? c.openingPortal : c.manageBilling}
            </Button>
          </div>
        )}
      </div>

      {wasCanceled && (
        <Alert className="max-w-2xl mx-auto mb-8">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>{c.canceledTitle}</AlertTitle>
          <AlertDescription>{c.canceledDesc}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
        {plans.map((plan) => (
          <PlanCard key={plan.name} {...plan} />
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground mt-6">{c.secureNote}</p>

      <div className="mt-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">{c.compareTitle}</h2>
        <p className="text-lg text-muted-foreground mb-8 text-center max-w-2xl mx-auto">
          {c.compareDescription}
        </p>

        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[30%] text-base text-left">{c.feature}</TableHead>
                  {planNames[language].map((planName) => (
                    <TableHead
                      key={planName}
                      className={cn(
                        'text-center text-base',
                        planName === 'Pro' && 'text-primary'
                      )}
                    >
                      {planName}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {c.featuresData.map((feature) => (
                  <TableRow key={feature.key}>
                    <TableCell className="font-medium text-left">{feature.text}</TableCell>
                    {Object.keys(planFeatureValues).map((planName) => (
                      <TableCell
                        key={`${feature.key}-${planName}`}
                        className={cn('text-center', planName === 'Pro' && 'bg-primary/5')}
                      >
                        {typeof planFeatureValues[planName][feature.key] === 'boolean' ? (
                          planFeatureValues[planName][feature.key] ? (
                            <Check className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <X className="h-5 w-5 text-muted-foreground mx-auto" />
                          )
                        ) : (
                          <span className="font-semibold">
                            {planFeatureValues[planName][feature.key]}
                          </span>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function SubscribePage() {
  return (
    <Suspense
      fallback={
        <div className="flex-grow flex items-center justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <SubscribePageContent />
    </Suspense>
  );
}
