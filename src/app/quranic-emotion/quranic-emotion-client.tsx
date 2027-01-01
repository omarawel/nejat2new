
"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Wand2, Loader2, AlertTriangle, Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { checkAndDecrementQuota, getUserQuota, UserQuota } from '@/lib/user-usage';
import { UpgradeInlineAlert } from '@/components/upgrade-inline-alert';
import { generateQuranicEmotion } from '@/ai/flows/generate-quranic-emotion';
import type { GenerateQuranicEmotionOutput } from '@/ai/flows/generate-quranic-emotion-types';
import { useUserAccess } from '@/hooks/use-user-access';
import { FeatureGate } from '@/components/feature-gate';
import { useToast } from '@/hooks/use-toast';


const content = {
    de: {
        pageTitle: "Quranische Emotion",
        pageDescription: "Finde Trost und Führung im Koran, basierend auf deinen Gefühlen.",
        backToFeatures: "Zurück zu den Funktionen",
        selectEmotion: "Gib deine Emotion ein",
        emotionPlaceholder: "z.B. Glücklich, Traurig, Dankbar...",
        findVerse: "Vers finden",
        findingVerse: "Vers wird gesucht...",
        resultsTitle: "Ein Vers für dich",
        errorFinding: "Fehler beim Finden des Verses. Bitte versuche es erneut.",
        proFeature: "Diese Funktion ist für Pro-Abonnenten verfügbar.",
        upgradeButton: "Jetzt upgraden",
        loginRequired: "Anmeldung erforderlich",
        loginToUse: "Bitte melde dich an, um diese Funktion zu nutzen.",
        comingSoonTitle: "Bald verfügbar",
        comingSoonDescription: "Diese Funktion wird bald verfügbar sein. Wir arbeiten hart daran!",
    },
    en: {
        pageTitle: "Quranic Emotion",
        pageDescription: "Find comfort and guidance in the Quran based on your feelings.",
        backToFeatures: "Back to Features",
        selectEmotion: "Enter your emotion",
        emotionPlaceholder: "e.g., Happy, Sad, Grateful...",
        findVerse: "Find Verse",
        findingVerse: "Finding verse...",
        resultsTitle: "A Verse for You",
        errorFinding: "Error finding verse. Please try again.",
        proFeature: "This feature is available for Pro subscribers.",
        upgradeButton: "Upgrade Now",
        loginRequired: "Login Required",
        loginToUse: "Please log in to use this feature.",
        comingSoonTitle: "Coming Soon",
        comingSoonDescription: "This feature will be available soon. We are working hard on it!",
    }
};

function QuranicEmotionComponent() {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    
    const { user } = useUserAccess('quranic_emotion');
    const [quota, setQuota] = useState<UserQuota | null>(null);

    const [emotion, setEmotion] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<GenerateQuranicEmotionOutput | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (user) {
            getUserQuota(user.uid).then(setQuota);
        }
    }, [user]);

    useEffect(() => {
        if (typeof document === "undefined") return;
        if (result) {
            document.documentElement.dataset.quranTextVisible = "true";
        } else {
            delete document.documentElement.dataset.quranTextVisible;
        }
        return () => {
            delete document.documentElement.dataset.quranTextVisible;
        };
    }, [result]);

    const handleFindVerse = async () => {
        toast({
            title: c.comingSoonTitle,
            description: c.comingSoonDescription,
        });
    }

    const canSubmit = quota ? quota.remaining > 0 : true;

    return (
        <div className="w-full max-w-2xl mx-auto">
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-3xl">{c.pageTitle}</CardTitle>
                    <CardDescription className="text-lg">{c.pageDescription}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <label htmlFor="emotion-input">{c.selectEmotion}</label>
                        <Input
                            id="emotion-input"
                            placeholder={c.emotionPlaceholder}
                            value={emotion}
                            onChange={(e) => setEmotion(e.target.value)}
                        />
                    </div>
                     <UpgradeInlineAlert quota={quota} isLoggedIn={!!user} />
                    <Button className="w-full" disabled={!emotion} onClick={handleFindVerse}>
                        <Wand2 className="mr-2 h-4 w-4" />
                        {c.findVerse}
                    </Button>
                </CardContent>
            </Card>

            {result && (
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>{c.resultsTitle}</CardTitle>
                        <CardDescription>{result.surah} ({result.reference})</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-2xl font-quranic text-right leading-relaxed">{result.arabic_verse}</p>
                        <p className="text-lg text-muted-foreground">&quot;{result.translation}&quot;</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default function QuranicEmotionClientPage() {
    const { loading, hasAccess, user } = useUserAccess('quranic_emotion');

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 flex-grow">
            <FeatureGate loading={loading} hasAccess={hasAccess} isLoggedIn={!!user}>
                <QuranicEmotionComponent />
            </FeatureGate>
        </div>
    );
}
