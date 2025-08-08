
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Heart } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import Image from 'next/image';

const PayPalIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M7.74 3.32a.998.998 0 0 0-.612.394C6.544 4.542 6.1 6.136 6.536 8.3c.424 2.11 1.764 3.324 3.524 3.324h1.764c.238 0 .464-.027.68-.078.684-.167 1.284-.523 1.712-1.123.484-.68.646-1.527.422-2.392-.252-1.025-.972-1.68-1.928-1.874-.38-.078-.776-.11-1.18-.11H8.97c-.238 0-.464.02-.68.07-.638.15-1.162.45-1.527.915-.404.52-.56 1.157-.428 1.774.064.303.16.58.288.832.12.24.27.45.444.63h.002c.003.002.004.005.004.005.002.002.003.003.003.003.004.004.008.007.012.01l.01.008.004.003c.01.006.018.013.028.018.003.002.007.003.01.004.023.01.048.018.072.026l.01.002c.046.014.093.023.14.032.004.002.008.002.01.003l.04.008c.026.004.05.008.074.01.02.002.04.002.06.004.043.004.086.006.13.006h2.822c1.76 0 2.92-1.214 3.344-3.326.436-2.164-.01-3.76-1.2-4.588a2.593 2.593 0 0 0-1.848-.508 3.974 3.974 0 0 0-1.23.234c-.88.33-1.57.94-1.964 1.794-.03.064-.06.13-.09.196-.003.004-.004.01-.006.014a.79.79 0 0 1-.03-.122c-.08-.26-.14-.525-.17-.79-.062-.51-.01-1.03.17-1.49.202-.52.55-1.01 1.04-1.37a2.536 2.536 0 0 1 1.63-.52c.26 0 .52.03.77.09.95.23 1.73.78 2.2 1.58.55.93.74 2.11.42 3.32-.34 1.28-1.21 2.22-2.45 2.47a4.98 4.98 0 0 1-1.33.15H9.69c-1.3 0-2.28-.79-2.61-2.4-.33-1.61.16-2.73.91-3.28a.998.998 0 0 0 .394-.614.996.996 0 0 0-.614-.393zM15.21 6.32a.996.996 0 0 0-1.123 0c-.5.5-.61 1.25-.33 1.94.34.85 1.13 1.41 2.05 1.5.06.01.12.01.18.01h2.2c.4 0 .78-.06 1.13-.19a1.732 1.732 0 0 0 1.05-1.53c.02-.38-.04-.77-.2-1.14-.17-.38-.43-.72-.77-.98-.38-.28-.84-.46-1.33-.53-.42-.06-.85-.06-1.28-.02-.6.06-1.18.28-1.7.62-.26.17-.5.37-.71.59z"></path>
    </svg>
);


const content = {
    de: {
        pageTitle: "Unterstütze Nejat",
        pageDescription: "Deine Unterstützung hilft uns, die Plattform weiterzuentwickeln, neue Funktionen zu erstellen und mehr Menschen zu erreichen. Jeder Beitrag, egal wie klein, macht einen großen Unterschied.",
        backToFeatures: "Zurück zu den Funktionen",
        donationTitle: "Unterstütze mit einer Spende",
        donationDescription: "Wenn du unsere Arbeit mit einem einmaligen Betrag unterstützen möchtest, kannst du dies sicher über PayPal tun.",
        paypalButton: "Über PayPal spenden",
        zakatTitle: "Informationen zu Zakat & Sadaqa",
        zakatDescription: "Möchtest du deine religiöse Pflicht der Zakat erfüllen oder freiwillig spenden (Sadaqa)? Besuche unsere Informationsseite, um mehr zu erfahren und deine Zakat zu berechnen.",
        zakatButton: "Mehr über Zakat & Sadaqa",
    },
    en: {
        pageTitle: "Support Nejat",
        pageDescription: "Your support helps us to further develop the platform, create new features, and reach more people. Every contribution, no matter how small, makes a big difference.",
        backToFeatures: "Back to Features",
        donationTitle: "Support with a Donation",
        donationDescription: "If you would like to support our work with a one-time amount, you can do so securely via PayPal.",
        paypalButton: "Donate via PayPal",
        zakatTitle: "Information on Zakat & Sadaqa",
        zakatDescription: "Do you want to fulfill your religious duty of Zakat or donate voluntarily (Sadaqa)? Visit our information page to learn more and calculate your Zakat.",
        zakatButton: "Learn about Zakat & Sadaqa",
    }
}

export default function DonationsPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;

  return (
    <div className="container mx-auto px-4 py-8">
      <Button asChild variant="ghost" className="mb-8">
        <Link href="/">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.backToFeatures}
        </Link>
      </Button>
      <header className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary">
            {c.pageTitle}
        </h1>
        <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.pageDescription}</p>
      </header>

      <div className="max-w-xl mx-auto space-y-8">
        <Card>
            <CardHeader>
                <CardTitle className="text-2xl flex items-center justify-center gap-2">
                    <Heart className="text-destructive"/>
                    {c.donationTitle}
                </CardTitle>
                <CardDescription className="text-center">
                   {c.donationDescription}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                 <Button asChild size="lg" className="bg-[#0070ba] hover:bg-[#005ea6] text-white font-bold">
                    <a href="https://www.paypal.com/donate/?hosted_button_id=YOUR_PAYPAL_BUTTON_ID" target="_blank" rel="noopener noreferrer">
                         <PayPalIcon />
                         <span className="ml-2">{c.paypalButton}</span>
                    </a>
                </Button>
            </CardContent>
        </Card>
        
        <Card className="bg-muted/50">
            <CardHeader>
                <CardTitle className="text-2xl text-center">
                    {c.zakatTitle}
                </CardTitle>
                 <CardDescription className="text-center">
                   {c.zakatDescription}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
                <Button asChild variant="secondary">
                   <Link href="/zakat-calculator">{c.zakatButton}</Link>
                </Button>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
