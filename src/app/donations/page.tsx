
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

export default function DonationsPage() {
    const { language } = useLanguage();
    const [content, setContent] = useState<DonationPageContent | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = getDonationPageContent((data) => {
            setContent(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const c = content?.[language] || {
        pageTitle: "Unterstütze Nejat",
        pageDescription: "Deine Unterstützung hilft uns, die Plattform weiterzuentwickeln...",
        donationTitle: "Unterstütze mit einer Spende",
        donationDescription: "Wenn du unsere Arbeit unterstützen möchtest...",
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
                    {language === 'de' ? 'Zurück zu den Funktionen' : 'Back to Features'}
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
                        }) : <p className="text-muted-foreground text-sm">Keine Spendenlinks konfiguriert.</p>}
                    </CardContent>
                </Card>
            </div>

        </div>
    );
}
