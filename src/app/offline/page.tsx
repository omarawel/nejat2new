
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { WifiOff, ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useRouter } from 'next/navigation';


const content = {
    de: {
        title: "Du bist offline",
        description: "Es scheint, als hättest du keine Internetverbindung. Wir können diese Seite nicht laden, da sie noch nicht für die Offline-Nutzung gespeichert wurde.",
        backToHome: "Zur Startseite"
    },
    en: {
        title: "You are Offline",
        description: "It seems you don't have an internet connection. We can't load this page as it hasn't been saved for offline use yet.",
        backToHome: "Back to Homepage"
    }
}

export default function OfflinePage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const router = useRouter();

    return (
        <div className="container mx-auto px-4 py-8 flex-grow flex items-center justify-center">
            <Card className="max-w-md text-center">
                <CardHeader>
                    <div className="mx-auto bg-destructive/10 rounded-full h-16 w-16 flex items-center justify-center mb-4">
                        <WifiOff className="h-8 w-8 text-destructive" />
                    </div>
                    <CardTitle className="text-2xl">{c.title}</CardTitle>
                    <CardDescription>{c.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={() => router.push('/')}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToHome}
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}

