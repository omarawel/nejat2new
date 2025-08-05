'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';


const Feature = ({ text, isIncluded, value }: { text: string; isIncluded: boolean; value?: string | number }) => (
  <li className="flex items-start gap-2">
    {isIncluded ? (
      <Check className="h-5 w-5 text-green-500 mt-1 flex-shrink-0" />
    ) : (
      <span className="h-5 w-5 mt-1 flex-shrink-0 text-muted-foreground"></span> // Placeholder for alignment
    )}
    <span className={cn(!isIncluded && 'text-muted-foreground line-through')}>{text}</span>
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
}

const PlanCard: React.FC<PlanCardProps> = ({ name, price, features, buttonText, buttonVariant, stripeLink }) => {
  const router = useRouter();

  const handleButtonClick = () => {
    if (stripeLink) {
      window.location.href = stripeLink;
    } else {
      // Handle 'Konto erstellen' or other non-Stripe actions
      router.push('/signup'); // Example for Konto erstellen
    }
  };

  return (
    <Card className={cn('flex flex-col', name === 'Pro' && 'border-primary border-2 shadow-lg')}>
      <CardHeader className="text-center">
        <CardTitle className={cn('text-2xl', name === 'Pro' && 'text-primary')}>{name}</CardTitle>
        <CardDescription className="text-4xl font-bold text-primary">{price}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <ul className="space-y-2 text-left">
          {features.map((feature, index) => (
            <Feature key={index} text={feature.text} isIncluded={feature.included} />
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
  { key: 'qibla_prayer_times', text: 'Qibla-Kompass & Gebetszeiten' },
  { key: 'islamic_knowledge', text: 'Islamische Wissensbibliothek' },
  { key: 'basic_tools', text: 'Grundlegende Tools (Tasbih, Tracker)' },
  { key: 'ai_requests', text: 'KI-Anfragen / Monat' },
  { key: 'support_dev', text: 'Entwicklung unterstützen' },
  { key: 'memorization_tool', text: 'auswendiglernen begrenzt' },
  { key: 'ad_free', text: 'Werbefreie Erfahrung' },
  { key: 'quran_offline', text: 'Koran Offline-Zugriff' },
  { key: 'early_access', text: 'Früher Zugriff auf neue Features' },
];

const planFeatureValues: Record<string, Record<string, string | number | boolean>> = {
  Kostenlos: { quran_hadith_access: true, qibla_prayer_times: true, islamic_knowledge: true, basic_tools: true, ai_requests: 3, support_dev: false, memorization_tool: false, ad_free: false, quran_offline: false, early_access: false, },
  Unterstützer: { quran_hadith_access: true, qibla_prayer_times: true, islamic_knowledge: true, basic_tools: true, ai_requests: 15, support_dev: true, memorization_tool: false, ad_free: false, quran_offline: false, early_access: false, },
  Pro: { quran_hadith_access: true, qibla_prayer_times: true, islamic_knowledge: true, basic_tools: true, ai_requests: 30, support_dev: true, memorization_tool: true, ad_free: true, quran_offline: true, early_access: false, },
  Patron: { quran_hadith_access: true, qibla_prayer_times: true, islamic_knowledge: true, basic_tools: true, ai_requests: 75, support_dev: true, memorization_tool: true, ad_free: true, quran_offline: true, early_access: true, },
};




const SubscribePage: React.FC = () => {
  const plans = [
    {
      name: 'Kostenlos',
      price: '€0.00',
      features: [
        { text: 'Vollständiger Koran & Hadith-Zugriff', included: true },
        { text: 'Qibla-Kompass & Gebetszeiten', included: true },
        { text: 'Islamische Wissensbibliothek', included: true },
        { text: 'Grundlegende Tools (Tasbih, Tracker)', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 3},
        { text: 'Entwicklung unterstützen', included: false },
        { text: 'auswendiglernen begrenzt', included: false },
        { text: 'Werbefreie Erfahrung', included: false },
        { text: 'Koran Offline-Zugriff', included: false },
        { text: 'Früher Zugriff auf neue Features', included: false },
      ],
      buttonText: 'Konto erstellen',
      buttonVariant: 'outline',
    },
    {
      name: 'Unterstützer',
      price: '€9.99', // Replace with actual price
      features: [
        { text: 'Vollständiger Koran & Hadith-Zugriff', included: true },
        { text: 'Qibla-Kompass & Gebetszeiten', included: true },
        { text: 'Islamische Wissensbibliothek', included: true},
        { text: 'Grundlegende Tools (Tasbih, Tracker)', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 15 },
        { text: 'Entwicklung unterstützen', included: true },
        { text: 'auswendiglernen begrenzt', included: false },
        { text: 'Werbefreie Erfahrung', included: false },
        { text: 'Koran Offline-Zugriff', included: false },
        { text: 'Früher Zugriff auf neue Features', included: false },
      ],
      buttonText: 'Plan wählen',
      buttonVariant: 'outline',
      stripeLink: 'https://buy.stripe.com/14AfZh79VgpV2mM4SfabK09',
    },
    {
      name: 'Pro',
      price: '€19.99', // Replace with actual price
      features: [
        { text: 'Vollständiger Koran & Hadith-Zugriff', included: true },
        { text: 'Qibla-Kompass & Gebetszeiten', included: true },
        { text: 'Islamische Wissensbibliothek', included: true},
        { text: 'Grundlegende Tools (Tasbih, Tracker)', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 30 },
        { text: 'Entwicklung unterstützen', included: true },
        { text: 'auswendiglernen begrenzt', included: true },
        { text: 'Werbefreie Erfahrung', included: true },
        { text: 'Koran Offline-Zugriff', included: true },
        { text: 'Früher Zugriff auf neue Features', included: false },
      ],
      buttonText: 'Jetzt starten',
      buttonVariant: 'default',
      stripeLink: 'https://buy.stripe.com/aFacN58dZ8Xt9Pe1G3abK07',
    },
    {
      name: 'Patron',
      price: '€49.99', // Replace with actual price
      features: [
        { text: 'Vollständiger Koran & Hadith-Zugriff', included: true },
        { text: 'Qibla-Kompass & Gebetszeiten', included: true },
        { text: 'Islamische Wissensbibliothek', included: true},
        { text: 'Grundlegende Tools (Tasbih, Tracker)', included: true },
        { text: 'KI-Anfragen / Monat', included: true, value: 75 },
        { text: 'Entwicklung unterstützen', included: true },
        { text: 'auswendiglernen begrenzt', included: true },
        { text: 'Werbefreie Erfahrung', included: true },
        { text: 'Koran Offline-Zugriff', included: true },
        { text: 'Früher Zugriff auf neue Features', included: true },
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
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
                  {plans.map(plan => (
                    <TableHead key={plan.name} className={cn('text-center text-base', plan.name === 'Pro' && 'text-primary')}>
                      {plan.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {featuresData.map(feature => (
                  <TableRow key={feature.key}>
                    <TableCell className="font-medium text-left">{feature.text}</TableCell>
                    {plans.map(plan => (
                      <TableCell key={`${feature.key}-${plan.name}`} className={cn('text-center', plan.name === 'Pro' && 'bg-primary/5')}>
                        {typeof planFeatureValues[plan.name][feature.key] === 'boolean' ? (
                           planFeatureValues[plan.name][feature.key] ? <Check className="h-5 w-5 text-green-500 mx-auto" /> : <span className="text-muted-foreground">x</span>
                        ) : (
                          <span className="font-semibold">{planFeatureValues[plan.name][feature.key]}</span>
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
