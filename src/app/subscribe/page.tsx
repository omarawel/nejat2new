
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Heart, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';


const Feature = ({ text, isIncluded, value }: { text: string; isIncluded: boolean; value?: string | number }) => (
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

interface PlanCardProps {
  name: string;
  price: string;
 features: { text: string; included: boolean; value?: string | number }[];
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

const featuresData = [
  { key: 'quran_hadith_access', text: 'Vollständiger Koran & Hadith-Zugriff' },
  { key: 'basic_tools', text: 'Grundlegende Tools (Qibla, Gebetszeiten etc.)' },
  { key: 'ai_requests', text: 'KI-Anfragen / Monat' },
  { key: 'ad_free', text: 'Werbefreie Erfahrung' },
  { key: 'memorization_tool', text: 'Auswendiglern-Tool' },
  { key: 'quran_offline', text: 'Koran Offline-Zugriff' },
  { key: 'early_access', text: 'Früher Zugriff auf neue Features' },
  { key: 'support_dev', text: 'Entwicklung unterstützen' },
];

const planFeatureValues: Record<string, Record<string, string | number | boolean>> = {
  Kostenlos: { quran_hadith_access: true, basic_tools: true, ai_requests: 3, ad_free: false, memorization_tool: false, quran_offline: false, early_access: false, support_dev: false },
  Unterstützer: { quran_hadith_access: true, basic_tools: true, ai_requests: 15, ad_free: false, memorization_tool: false, quran_offline: false, early_access: false, support_dev: true },
  Pro: { quran_hadith_access: true, basic_tools: true, ai_requests: 30, ad_free: true, memorization_tool: true, quran_offline: true, early_access: false, support_dev: true },
  Patron: { quran_hadith_access: true, basic_tools: true, ai_requests: 75, ad_free: true, memorization_tool: true, quran_offline: true, early_access: true, support_dev: true },
};


const SubscribePage: React.FC = () => {
  const plans: PlanCardProps[] = [
    {
      name: 'Kostenlos',
      price: '€0.00',
      features: [
        { text: 'Vollständiger Koran & Hadith-Zugriff', included: true },
        { text: 'Grundlegende Tools (Qibla, Gebetszeiten etc.)', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 3 },
        { text: 'Werbefreie Erfahrung', included: false },
        { text: 'Auswendiglern-Tool', included: false },
        { text: 'Koran Offline-Zugriff', included: false },
        { text: 'Früher Zugriff auf neue Features', included: false },
        { text: 'Entwicklung unterstützen', included: false },
      ],
      buttonText: 'Konto erstellen',
      buttonVariant: 'outline',
    },
    {
      name: 'Unterstützer',
      price: '€2.99',
      features: [
        { text: 'Alle kostenlosen Features, plus:', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 15 },
        { text: 'Werbefreie Erfahrung', included: false },
        { text: 'Auswendiglern-Tool', included: false },
        { text: 'Koran Offline-Zugriff', included: false },
        { text: 'Entwicklung unterstützen', included: true },
      ],
      buttonText: 'Plan wählen',
      buttonVariant: 'outline',
      stripeLink: 'https://buy.stripe.com/14AfZh79VgpV2mM4SfabK09',
    },
    {
      name: 'Pro',
      price: '€4.99',
      isRecommended: true,
      features: [
        { text: 'Alle Unterstützer-Features, plus:', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 30 },
        { text: 'Werbefreie Erfahrung', included: true },
        { text: 'Auswendiglern-Tool', included: true },
        { text: 'Koran Offline-Zugriff', included: true },
      ],
      buttonText: 'Jetzt starten',
      buttonVariant: 'default',
      stripeLink: 'https://buy.stripe.com/aFacN58dZ8Xt9Pe1G3abK07',
    },
    {
      name: 'Patron',
      price: '€9.99',
      features: [
        { text: 'Alle Pro-Features, plus:', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 75 },
        { text: 'Früher Zugriff auf neue Features', included: true },
        { text: 'Direkter Einfluss auf die Entwicklung', included: true },
      ],
      buttonText: 'Plan wählen',
      buttonVariant: 'outline',
      stripeLink: 'https://buy.stripe.com/7sY28rbqbehN5yY4SfabK08',
    },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-5xl mx-auto text-center mb-12">
        <h1 className="text-3xl md:text-4xl font-bold mb-4">Wähle deinen Plan</h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Schalte mit Nejat Pro exklusive KI-Funktionen und eine werbefreie Erfahrung frei und unterstütze die Weiterentwicklung der App.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-stretch">
        {plans.map((plan) => (
          <PlanCard key={plan.name} {...plan} />
        ))}
      </div>

      <div className="mt-16">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">Vergleiche die Pläne</h2>
        <p className="text-lg text-muted-foreground mb-8 text-center max-w-2xl mx-auto">
          Finde den perfekten Plan für deine Bedürfnisse.
        </p>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[30%] text-base text-left">Feature</TableHead>
                  {Object.keys(planFeatureValues).map(planName => (
                    <TableHead key={planName} className={cn('text-center text-base', planName === 'Pro' && 'text-primary')}>
                      {planName}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {featuresData.map(feature => (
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
