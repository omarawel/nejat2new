
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ExternalLink, Heart, Loader2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { PayPalIcon } from '@/components/icons';
import { useEffect, useState } from 'react';
import { getDonationPageContent, type DonationPageContent } from '@/lib/donations';

const iconMap: { [key: string]: React.FC<any> } = {
    PayPalIcon: PayPalIcon,
    Heart: Heart,
};

const FALLBACK_COPY = {
    de: {
        pageTitle: "Unterstütze Nejat Pro",
        pageDescription: "Deine Unterstützung hilft uns, authentisches islamisches Wissen, Koran-Studium und hilfreiche Werkzeuge dauerhaft auf Deutsch und Englisch frei zugänglich zu halten.",
        donationTitle: "Gemeinsam Gutes bewirken",
        donationDescription: "Jeder Beitrag unterstützt Serverkosten, redaktionelle Pflege und neue Bildungsfunktionen für die gesamte Gemeinschaft.",
        emptyNotice: "Du kannst Nejat Pro jederzeit über eine Nejat Pro-Mitgliedschaft unterstützen oder uns für Förderpartnerschaften direkt kontaktieren.",
        membershipCta: "Zur Mitgliedschaft",
        contactCta: "Kontakt aufnehmen",
        back: "Zurück zu den Funktionen",
    },
    en: {
        pageTitle: "Support Nejat Pro",
        pageDescription: "Your support helps us keep authentic Islamic knowledge, Quran study tools, and daily companions accessible in both English and German.",
        donationTitle: "Support Beneficial Knowledge",
        donationDescription: "Every contribution helps sustain hosting, editorial curation, and new educational tools for the community.",
        emptyNotice: "You can support Nejat Pro at any time through a Nejat Pro membership or reach out to us directly regarding community sponsorships.",
        membershipCta: "View Membership",
        contactCta: "Contact Us",
        back: "Back to Features",
    },
};

export default function DonationsPage() {
    const { language } = useLanguage();
    const langKey: "de" | "en" = language === "en" ? "en" : "de";
    const [content, setContent] = useState<DonationPageContent | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = getDonationPageContent((data) => {
            setContent(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const fallback = FALLBACK_COPY[langKey];
    const c = {
        pageTitle: content?.[langKey]?.pageTitle || fallback.pageTitle,
        pageDescription: content?.[langKey]?.pageDescription || fallback.pageDescription,
        donationTitle: content?.[langKey]?.donationTitle || fallback.donationTitle,
        donationDescription: content?.[langKey]?.donationDescription || fallback.donationDescription,
    };
    const links = content?.links || [];

    if (loading) {
        return <div className="flex-grow flex items-center justify-center p-4"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {fallback.back}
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
                    <CardContent className="flex flex-col items-center gap-4">
                        {links.length > 0 ? links.map(link => {
                           const Icon = iconMap[link.icon] || Heart;
                           return (
                             <Button key={link.id} asChild size="lg" className="w-full max-w-xs">
                                <a href={link.url} target="_blank" rel="noopener noreferrer">
                                     <Icon className="mr-2 h-5 w-5" />
                                     {link.name}
                                     <ExternalLink className="ml-2 h-4 w-4" />
                                </a>
                            </Button>
                           )
                        }) : (
                            <div className="text-center space-y-4">
                                <p className="text-muted-foreground text-sm leading-relaxed">{fallback.emptyNotice}</p>
                                <div className="flex flex-wrap justify-center gap-3">
                                    <Button asChild>
                                        <Link href="/subscribe">{fallback.membershipCta}</Link>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <Link href="/contact">{fallback.contactCta}</Link>
                                    </Button>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}
