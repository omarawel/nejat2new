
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

const PayPalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.74 3.32a.998.998 0 0 0-.612.394C6.544 4.542 6.1 6.136 6.536 8.3c.424 2.11 1.764 3.324 3.524 3.324h1.764c.238 0 .464-.027.68-.078.684-.167 1.284-.523 1.712-1.123.484-.68.646-1.527.422-2.392-.252-1.025-.972-1.68-1.928-1.874-.38-.078-.776-.11-1.18-.11H8.97c-.238 0-.464.02-.68.07-.638.15-1.162.45-1.527.915-.404.52-.56 1.157-.428 1.774.064.303.16.58.288.832.12.24.27.45.444.63h.002c.003.002.004.005.004.005.002.002.003.003.003.003.004.004.008.007.012.01l.01.008.004.003c.01.006.018.013.028.018.003.002.007.003.01.004.023.01.048.018.072.026l.01.002c.046.014.093.023.14.032.004.002.008.002.01.003l.04.008c.026.004.05.008.074.01.02.002.04.002.06.004.043.004.086.006.13.006h2.822c1.76 0 2.92-1.214 3.344-3.326.436-2.164-.01-3.76-1.2-4.588a2.593 2.593 0 0 0-1.848-.508 3.974 3.974 0 0 0-1.23.234c-.88.33-1.57.94-1.964 1.794-.03.064-.06.13-.09.196-.003.004-.004.01-.006.014a.79.79 0 0 1-.03-.122c-.08-.26-.14-.525-.17-.79-.062-.51-.01-1.03.17-1.49.202-.52.55-1.01 1.04-1.37a2.536 2.536 0 0 1 1.63-.52c.26 0 .52.03.77.09.95.23 1.73.78 2.2 1.58.55.93.74 2.11.42 3.32-.34 1.28-1.21 2.22-2.45 2.47a4.98 4.98 0 0 1-1.33.15H9.69c-1.3 0-2.28-.79-2.61-2.4-.33-1.61.16-2.73.91-3.28a.998.998 0 0 0 .394-.614.996.996 0 0 0-.614-.393zM15.21 6.32a.996.996 0 0 0-1.123 0c-.5.5-.61 1.25-.33 1.94.34.85 1.13 1.41 2.05 1.5.06.01.12.01.18.01h2.2c.4 0 .78-.06 1.13-.19a1.732 1.732 0 0 0 1.05-1.53c.02-.38-.04-.77-.2-1.14-.17-.38-.43-.72-.77-.98-.38-.28-.84-.46-1.33-.53-.42-.06-.85-.06-1.28-.02-.6.06-1.18.28-1.7.62-.26.17-.5.37-.71.59z"></path>
    </svg>
);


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

       <div className="max-w-5xl mx-auto text-center my-16">
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                    <Heart className="text-destructive"/>
                    Unterstütze mit einer Spende
                </CardTitle>
                <CardDescription>
                    Möchtest du uns mit einem einmaligen Betrag unterstützen? Jede Spende hilft uns, die Plattform weiterzuentwickeln und mehr Menschen zu erreichen.
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <Button asChild size="lg" className="bg-[#0070ba] hover:bg-[#005ea6] text-white font-bold">
                    <a href="https://www.paypal.com/donate/?hosted_button_id=YOUR_PAYPAL_BUTTON_ID" target="_blank" rel="noopener noreferrer">
                         <PayPalIcon />
                         <span className="ml-2">Über PayPal spenden</span>
                    </a>
                </Button>
            </CardContent>
        </Card>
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

