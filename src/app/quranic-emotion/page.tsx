
"use client"

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Wand2, Loader2, AlertTriangle, Sparkles } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { checkAndDecrementQuota, getUserQuota, UserQuota } from '@/lib/user-usage';
import { UpgradeInlineAlert } from '@/components/upgrade-inline-alert';
import { generateQuranicEmotion, type GenerateQuranicEmotionOutput } from '@/ai/flows/generate-quranic-emotion';
import { useUserAccess } from '@/hooks/use-user-access';
import { FeatureGate } from '@/components/feature-gate';


const content = {
    de: {
        pageTitle: "Quranische Emotion",
        pageDescription: "Finde Trost und Führung im Koran, basierend auf deinen Gefühlen.",
        backToFeatures: "Zurück zu den Funktionen",
        selectEmotion: "Wähle deine Emotion",
        findVerse: "Vers finden",
        findingVerse: "Vers wird gesucht...",
        resultsTitle: "Ein Vers für dich",
        errorFinding: "Fehler beim Finden des Verses. Bitte versuche es erneut.",
        proFeature: "Diese Funktion ist für Pro-Abonnenten verfügbar.",
        upgradeButton: "Jetzt upgraden",
        loginRequired: "Anmeldung erforderlich",
        loginToUse: "Bitte melde dich an, um diese Funktion zu nutzen.",
        emotions: {
            "Happy": "Glücklich",
            "Sad": "Traurig",
            "Grateful": "Dankbar",
            "Anxious": "Ängstlich",
            "Hopeful": "Hoffnungsvoll",
            "Angry": "Wütend"
        }
    },
    en: {
        pageTitle: "Quranic Emotion",
        pageDescription: "Find comfort and guidance in the Quran based on your feelings.",
        backToFeatures: "Back to Features",
        selectEmotion: "Select your emotion",
        findVerse: "Find Verse",
        findingVerse: "Finding verse...",
        resultsTitle: "A Verse for You",
        errorFinding: "Error finding verse. Please try again.",
        proFeature: "This feature is available for Pro subscribers.",
        upgradeButton: "Upgrade Now",
        loginRequired: "Login Required",
        loginToUse: "Please log in to use this feature.",
        emotions: {
            "Happy": "Happy",
            "Sad": "Sad",
            "Grateful": "Grateful",
            "Anxious": "Anxious",
            "Hopeful": "Hopeful",
            "Angry": "Angry"
        }
    }
};

function QuranicEmotionComponent() {
    const { language } = useLanguage();
    const c = content[language];
    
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

    const handleFindVerse = async () => {
        if (!emotion) return;
        setIsLoading(true);
        setError(null);
        setResult(null);
        
        const quotaResult = await checkAndDecrementQuota(user?.uid || null);
        if (!quotaResult.success) {
            setQuota(quotaResult.quota);
            setIsLoading(false);
            return;
        }
        setQuota(quotaResult.quota);

        try {
            const aiResult = await generateQuranicEmotion({ emotion });
            setResult(aiResult);
        } catch (e) {
            console.error(e);
            setError(c.errorFinding);
        } finally {
            setIsLoading(false);
        }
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
                    <Select onValueChange={setEmotion} value={emotion}>
                        <SelectTrigger>
                            <SelectValue placeholder={c.selectEmotion} />
                        </SelectTrigger>
                        <SelectContent>
                            {Object.entries(c.emotions).map(([key, value]) => (
                                <SelectItem key={key} value={key}>{value}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                     <UpgradeInlineAlert quota={quota} isLoggedIn={!!user} />
                    <Button className="w-full" disabled={isLoading || !emotion || !canSubmit} onClick={handleFindVerse}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {c.findingVerse}
                            </>
                        ) : (
                            <>
                                <Wand2 className="mr-2 h-4 w-4" />
                                {c.findVerse}
                            </>
                        )}
                    </Button>
                </CardContent>
            </Card>

            {isLoading && (
                <div className="flex items-center justify-center p-8 mt-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            )}

            {error && (
                <Alert variant="destructive" className="mt-8">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {result && (
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>{c.resultsTitle}</CardTitle>
                        <CardDescription>{result.surah} ({result.reference})</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-2xl font-quranic text-right leading-relaxed">{result.arabic_verse}</p>
                        <p className="text-lg text-muted-foreground">"{result.translation}"</p>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default function QuranicEmotionPage() {
    const { loading, hasAccess, user } = useUserAccess('quranic_emotion');
    const { language } = useLanguage();
    const c = content[language];

    return (
        <div className="container mx-auto px-4 py-8 flex-grow">
            <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.backToFeatures}
                </Link>
            </Button>
            <FeatureGate loading={loading} hasAccess={hasAccess} isLoggedIn={!!user}>
                <QuranicEmotionComponent />
            </FeatureGate>
        </div>
    );
}
