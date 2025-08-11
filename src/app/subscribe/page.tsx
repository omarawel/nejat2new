
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Heart, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useLanguage } from '@/components/language-provider';


const content = {
  de: {
    pageTitle: "Wähle deinen Plan",
    pageDescription: "Schalte mit Nejat Pro exklusive KI-Funktionen und eine werbefreie Erfahrung frei und unterstütze die Weiterentwicklung der App.",
    free: "Kostenlos",
    freePrice: "€0.00",
    supporter: "Unterstützer",
    supporterPrice: "€2.99",
    pro: "Pro",
    proPrice: "€4.99",
    patron: "Patron",
    patronPrice: "€9.99",
    createAccount: "Konto erstellen",
    choosePlan: "Plan wählen",
    getStarted: "Jetzt starten",
    allFreeFeatures: "Alle kostenlosen Features, plus:",
    allSupporterFeatures: "Alle Unterstützer-Features, plus:",
    allProFeatures: "Alle Pro-Features, plus:",
    directInfluence: "Direkter Einfluss auf die Entwicklung",
    compareTitle: "Vergleiche die Pläne",
    compareDescription: "Finde den perfekten Plan für deine Bedürfnisse.",
    feature: "Feature",
    featuresData: [
        { key: 'quran_hadith_access', text: 'Vollständiger Koran & Hadith-Zugriff' },
        { key: 'basic_tools', text: 'Grundlegende Tools (Qibla, Gebetszeiten etc.)' },
        { key: 'ai_requests', text: 'KI-Anfragen / Monat' },
        { key: 'ad_free', text: 'Werbefreie Erfahrung' },
        { key: 'memorization_tool', text: 'Auswendiglernen-Tool' },
        { key: 'quran_offline', text: 'Koran Offline-Zugriff' },
        { key: 'early_access', text: 'Früher Zugriff auf neue Features' },
        { key: 'support_dev', text: 'Entwicklung unterstützen' },
    ]
  },
  en: {
    pageTitle: "Choose Your Plan",
    pageDescription: "Unlock exclusive AI features and an ad-free experience with Nejat Pro, and support the continued development of the app.",
    free: "Free",
    freePrice: "€0.00",
    supporter: "Supporter",
    supporterPrice: "€2.99",
    pro: "Pro",
    proPrice: "€4.99",
    patron: "Patron",
    patronPrice: "€9.99",
    createAccount: "Create Account",
    choosePlan: "Choose Plan",
    getStarted: "Get Started",
    allFreeFeatures: "All free features, plus:",
    allSupporterFeatures: "All Supporter features, plus:",
    allProFeatures: "All Pro features, plus:",
    directInfluence: "Direct influence on development",
    compareTitle: "Compare Plans",
    compareDescription: "Find the perfect plan for your needs.",
    feature: "Feature",
    featuresData: [
      { key: 'quran_hadith_access', text: 'Full Quran & Hadith Access' },
      { key: 'basic_tools', text: 'Basic Tools (Qibla, Prayer Times, etc.)' },
      { key: 'ai_requests', text: 'AI Requests / Month' },
      { key: 'ad_free', text: 'Ad-free Experience' },
      { key: 'memorization_tool', text: 'Memorization Tool' },
      { key: 'quran_offline', text: 'Quran Offline Access' },
      { key: 'early_access', text: 'Early Access to New Features' },
      { key: 'support_dev', text: 'Support Development' },
    ]
  }
}

const planFeatureValues: Record<string, Record<string, string | number | boolean>> = {
  Free: { quran_hadith_access: true, basic_tools: true, ai_requests: 3, ad_free: false, memorization_tool: false, quran_offline: false, early_access: false, support_dev: false },
  Supporter: { quran_hadith_access: true, basic_tools: true, ai_requests: 15, ad_free: false, memorization_tool: false, quran_offline: false, early_access: false, support_dev: true },
  Pro: { quran_hadith_access: true, basic_tools: true, ai_requests: 30, ad_free: true, memorization_tool: true, quran_offline: true, early_access: false, support_dev: true },
  Patron: { quran_hadith_access: true, basic_tools: true, ai_requests: 75, ad_free: true, memorization_tool: true, quran_offline: true, early_access: true, support_dev: true },
};


const Feature = ({ text, isIncluded, value }: { text: string; isIncluded: boolean; value?: string | number | boolean }) => (
  <li className="flex items-start gap-2">
    {isIncluded ? (
      <Check className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
    ) : (
      <X className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
    )}
    <span className={cn(!isIncluded && 'text-muted-foreground')}>{text}</span>
    {value !== undefined && <span className="ml-auto font-semibold">{value}</span>}
  </li>
);

interface PlanFeature {
  key: string;
  text: string;
  included: boolean;
  value?: string | number | boolean | undefined;
}

interface PlanCardProps {
  name: string;
  price: string;
  features: PlanFeature[];
  buttonText: string | React.ReactNode;
  buttonVariant: 'default' | 'outline';
  stripeLink?: string;
  isRecommended?: boolean;
}

const PlanCard: React.FC<PlanCardProps> = ({ name, price, features, buttonText, buttonVariant, stripeLink, isRecommended }) => {
  const router = useRouter();

  const handleButtonClick = () => {
    if (stripeLink) {
      window.location.href = stripeLink;
    } else {
      router.push('/signup');
    }
  };

  return (
    <Card className={cn('flex flex-col', isRecommended && 'border-primary border-2 shadow-lg')}>
      <CardHeader className="text-center">
        <CardTitle className={cn('text-2xl', isRecommended && 'text-primary')}>{name}</CardTitle>
        <CardDescription className="text-4xl font-bold">{price}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <ul className="space-y-3 text-left">
          {features.map((feature, index) => (
            <Feature key={index} text={feature.text} isIncluded={feature.included} value={feature.value} />
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button onClick={handleButtonClick} className="w-full" variant={buttonVariant}>
          {buttonText}
        </Button>
      </CardFooter>
    </Card>
  );
};


const SubscribePage: React.FC = () => {
  const { language } = useLanguage();
  const c = content[language];

  const getFeaturesForPlan = (planName: keyof typeof planFeatureValues): PlanFeature[] => {
    const planValues = planFeatureValues[planName];
    const features: PlanFeature[] = c.featuresData.map(feature => ({
        key: feature.key,
        text: feature.text,
        included: !!planValues[feature.key],
        value: typeof planValues[feature.key] === 'number' ? planValues[feature.key] : undefined
    }));

    if (planName === 'Supporter') return [{ text: c.allFreeFeatures, included: true, key: 'desc_free'}, ...features.filter(f => f.key && !planFeatureValues['Free'][f.key!] && f.included)];
    if (planName === 'Pro') return [{ text: c.allSupporterFeatures, included: true, key: 'desc_supporter'}, ...features.filter(f => f.key && !planFeatureValues['Supporter'][f.key!] && f.included)];
    if (planName === 'Patron') return [{ text: c.allProFeatures, included: true, key: 'desc_pro'}, {key: 'influence', text: c.directInfluence, included: true}, ...features.filter(f => f.key && !planFeatureValues['Pro'][f.key!] && f.included)];
    return features;
  };
  
  const plans: PlanCardProps[] = [
    {
      name: c.free,
      price: c.freePrice,
      features: getFeaturesForPlan('Free'),
      buttonText: c.createAccount,
      buttonVariant: 'outline',
    },
    {
      name: c.supporter,
      price: c.supporterPrice,
      features: getFeaturesForPlan('Supporter'),
      buttonText: c.choosePlan,
      buttonVariant: 'outline',
      stripeLink: 'https://buy.stripe.com/14AfZh79VgpV2mM4SfabK09',
    },
    {
      name: c.pro,
      price: c.proPrice,
      isRecommended: true,
      features: getFeaturesForPlan('Pro'),
      buttonText: c.getStarted,
      buttonVariant: 'default',
      stripeLink: 'https://buy.stripe.com/aFacN58dZ8Xt9Pe1G3abK07',
    },
    {
      name: c.patron,
      price: c.patronPrice,
      features: getFeaturesForPlan('Patron'),
      buttonText: c.choosePlan,
      buttonVariant: 'outline',
      stripeLink: 'https://buy.stripe.com/7sY28rbqbehN5yY4SfabK08',
    },
  ];

  const planNames = {
    de: ["Kostenlos", "Unterstützer", "Pro", "Patron"],
    en: ["Free", "Supporter", "Pro", "Patron"],
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">{c.pageTitle}</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          {c.pageDescription}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
        {plans.map((plan) => (
          <PlanCard key={plan.name} {...plan} />
        ))}
      </div>

      <div className="mt-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">{c.compareTitle}</h2>
        <p className="text-lg text-muted-foreground mb-8 text-center max-w-2xl mx-auto">
          {c.compareDescription}
        </p>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[30%] text-base text-left">{c.feature}</TableHead>
                  {planNames[language].map(planName => (
                    <TableHead key={planName} className={cn('text-center text-base', (planName === 'Pro' || planName === "Pro") && 'text-primary')}>
                      {planName}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {c.featuresData.map(feature => (
                  <TableRow key={feature.key}>
                    <TableCell className="font-medium text-left">{feature.text}</TableCell>
                    {Object.keys(planFeatureValues).map(planName => (
                      <TableCell key={`${feature.key}-${planName}`} className={cn('text-center', planName === 'Pro' && 'bg-primary/5')}>
                        {typeof planFeatureValues[planName][feature.key] === 'boolean' ? (
                           planFeatureValues[planName][feature.key] ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <X className="h-5 w-5 text-muted-foreground mx-auto" />
                        ) : (
                          <span className="font-semibold">{planFeatureValues[planName][feature.key]}</span>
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
};

export default SubscribePage;
