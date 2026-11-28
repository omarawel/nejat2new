
"use client"

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2, ArrowLeft, Share2, Heart, BookOpen, Copy } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { addFavorite } from '@/lib/favorites';
import { toBlob } from 'html-to-image';
import { Badge } from '@/components/ui/badge';
import { Moon } from 'lucide-react';
import { getTodaysContent, type DailyContentItem } from '@/lib/daily-content';
import { FALLBACK_DAILY_VERSES, getDayOfYearIndex } from '@/lib/default-daily-content';

const content = {
    de: {
        title: "Vers des Tages",
        description: "Eine tägliche Inspiration aus dem Heiligen Koran, um den Glauben zu stärken und über die Worte Allahs nachzudenken.",
        backToFeatures: "Zurück zu den Funktionen",
        newVerse: "Neuer Vers",
        surah: "Sure",
        intro: "Der Koran ist eine Quelle der Rechtleitung, Barmherzigkeit und Weisheit. Ein einziger Vers kann das Herz berühren, den Verstand erleuchten und den Weg für den Tag weisen. Diese Funktion bietet dir täglich einen neuen, inspirierenden Vers, um deine Verbindung zum Buch Allahs zu vertiefen.",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        verseCopied: "Vers-Bild in die Zwischenablage kopiert.",
        favoriteSaved: "Als Favorit gespeichert!",
        loginToSave: "Anmelden, um Favoriten zu speichern.",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        copyImage: "Bild kopieren",
        noContent: "Heute ist kein Vers verfügbar. Bitte schaue morgen wieder vorbei."
    },
    en: {
        title: "Verse of the Day",
        description: "A daily inspiration from the Holy Quran to strengthen faith and reflect upon the words of Allah.",
        backToFeatures: "Back to Features",
        newVerse: "New Verse",
        surah: "Surah",
        intro: "The Quran is a source of guidance, mercy, and wisdom. A single verse can touch the heart, enlighten the mind, and guide one's way for the day. This feature offers you a new, inspiring verse daily to deepen your connection with the Book of Allah.",
        shareError: "Sharing is not supported by your browser.",
        verseCopied: "Verse image copied to clipboard.",
        favoriteSaved: "Saved to favorites!",
        loginToSave: "Login to save favorites.",
        errorSaving: "Error saving favorite.",
        copyImage: "Copy Image",
        noContent: "No verse is available today. Please check back tomorrow."
    }
}

export default function VerseOfTheDayPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);

    const fallbackVerse = FALLBACK_DAILY_VERSES[getDayOfYearIndex(FALLBACK_DAILY_VERSES.length)];
    const [verse, setVerse] = useState<DailyContentItem | null>({
        arabic: fallbackVerse.arabic,
        text_de: fallbackVerse.text_de,
        text_en: fallbackVerse.text_en,
        surah_de: fallbackVerse.surah_de,
        surah_en: fallbackVerse.surah_en,
        reference: fallbackVerse.reference,
    } as DailyContentItem);
    const [loading, setLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const postcardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getTodaysContent('verse').then(item => {
            if (item) {
                setVerse(item);
            }
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const showLoginToast = () => {
        toast({
            title: c.loginToSave,
            variant: 'destructive',
            description: <Button variant="secondary" size="sm" asChild className="mt-2"><Link href="/login">Login</Link></Button>,
        });
    }

    const handleShare = async () => {
        if (!postcardRef.current || !verse) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;

            const file = new File([blob], `verse-${verse.reference}.png`, { type: 'image/png' });
            
            const shareData = {
                files: [file],
                title: c.title,
                text: `"${language === 'de' ? verse.text_de : verse.text_en}" - Quran ${verse.reference}`
            };

            if (navigator.share && navigator.canShare(shareData)) {
                await navigator.share(shareData);
            } else {
                 await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                toast({ description: c.verseCopied });
            }
        } catch (error) {
            console.error('Error sharing:', error);
             if (error instanceof Error && error.name === 'NotAllowedError') {
                 try {
                     const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
                     if (!blob) return;
                     await navigator.clipboard.write([ new ClipboardItem({ 'image/png': blob }) ]);
                     toast({ description: c.verseCopied });
                 } catch (copyError) {
                      toast({ variant: 'destructive', description: c.shareError });
                 }
            } else {
                 toast({ variant: 'destructive', description: c.shareError });
            }
        }
    };
    
    const handleCopyImage = async () => {
        if (!postcardRef.current || !verse) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            toast({ description: c.verseCopied });
        } catch (error) {
            console.error('Error copying image:', error);
            toast({ variant: 'destructive', description: c.shareError });
        }
    };
    
    const handleSaveFavorite = async () => {
        if (!user) {
            showLoginToast();
            return;
        }
        if (!verse) return;
        setIsSaving(true);
        const textToSave = `Quran, ${c.surah} ${language === 'de' ? verse.surah_de : verse.surah_en}, ${verse.reference}\n\n"${language === 'de' ? verse.text_de : verse.text_en}"`;
        try {
            await addFavorite(user.uid, textToSave);
            toast({ title: c.favoriteSaved });
        } catch (error) {
            console.error("Error saving favorite: ", error);
            toast({ variant: 'destructive', title: c.errorSaving });
        } finally {
            setIsSaving(false);
        }
    }


    return (
        <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center flex-grow">
             <div className="w-full max-w-2xl">
                <Button asChild variant="ghost" className="mb-4">
                    <Link href="/">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToFeatures}
                    </Link>
                </Button>
                <Card 
                    ref={postcardRef}
                    className="w-full shadow-2xl bg-card border-amber-200/50 dark:border-amber-800/50 bg-paper-texture"
                >
                    <CardContent className="p-2">
                        <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-6 min-h-[300px] flex flex-col items-center justify-center text-center bg-transparent">
                            <div className="flex-grow flex flex-col items-center justify-center">
                                {loading ? (
                                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                ) : verse ? (
                                    <div className="space-y-6">
                                        <p className="text-3xl font-quranic text-center tracking-wide leading-relaxed">{verse.arabic}</p>
                                        <p className="text-lg leading-relaxed text-foreground/90">&quot;{language === 'de' ? verse.text_de : verse.text_en}&quot;</p>
                                        <p className="text-sm text-muted-foreground">{c.surah} {language === 'de' ? verse.surah_de : verse.surah_en}, {verse.reference}</p>
                                    </div>
                                ) : <p className="text-muted-foreground">{c.noContent}</p>}
                            </div>
                             <div className="relative pt-4 mt-auto">
                                <Link href="/" className="inline-block relative">
                                   <span className="text-sm font-bold text-muted-foreground/80">Nejat</span>
                                   <Badge variant="outline" className="absolute -top-2.5 -right-7 h-auto px-1 py-0 text-[9px] text-primary border-primary">Pro</Badge>
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                <div className="w-full mt-4 grid grid-cols-3 gap-2">
                    <Button variant="outline" aria-label="Share" onClick={handleShare}>
                        <Share2 className="h-5 w-5" />
                    </Button>
                     <Button variant="outline" aria-label="Copy Image" onClick={handleCopyImage}>
                        <Copy className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" aria-label="Favorite" onClick={handleSaveFavorite} disabled={isSaving || loadingAuth}>
                       {isSaving ? <Loader2 className="h-5 w-5 animate-spin"/> : <Heart className="h-5 w-5" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}
