
"use client"

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, Loader2, Share2, Heart, BookOpen, Copy } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { addFavorite } from '@/lib/favorites';
import { toBlob } from 'html-to-image';
import { NejatLogo } from '@/components/nejat-logo';
import { getSafeMediaUrl, getTodaysContent, type DailyContentItem } from '@/lib/daily-content';
import { FALLBACK_DAILY_VERSES, getDayOfYearIndex } from '@/lib/default-daily-content';

const content = {
    de: {
        title: "Vers des Tages",
        description: "Eine tägliche Inspiration aus dem Heiligen Koran, um den Glauben zu stärken und über die Worte Allahs nachzudenken.",
        backToFeatures: "Zurück zu den Funktionen",
        newVerse: "Weiterer Vers",
        surah: "Sure",
        intro: "Der Koran ist eine Quelle der Rechtleitung, Barmherzigkeit und Weisheit. Ein einziger Vers kann das Herz berühren, den Verstand erleuchten und den Weg für den Tag weisen. Diese Funktion bietet dir täglich einen neuen, inspirierenden Vers, um deine Verbindung zum Buch Allahs zu vertiefen.",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        verseCopied: "Vers-Bild in die Zwischenablage kopiert.",
        verseTextCopied: "Vers als Text in die Zwischenablage kopiert.",
        favoriteSaved: "Als Favorit gespeichert!",
        loginToSave: "Anmelden, um Favoriten zu speichern.",
        login: "Anmelden",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        copyImage: "Kopieren",
        share: "Teilen",
        favorite: "Favorit",
        readQuran: "Im Heiligen Koran weiterlesen",
        noContent: "Heute ist kein Vers verfügbar. Bitte schaue morgen wieder vorbei."
    },
    en: {
        title: "Verse of the Day",
        description: "A daily inspiration from the Holy Quran to strengthen faith and reflect upon the words of Allah.",
        backToFeatures: "Back to Features",
        newVerse: "Another Verse",
        surah: "Surah",
        intro: "The Quran is a source of guidance, mercy, and wisdom. A single verse can touch the heart, enlighten the mind, and guide one's way for the day. This feature offers you a new, inspiring verse daily to deepen your connection with the Book of Allah.",
        shareError: "Sharing is not supported by your browser.",
        verseCopied: "Verse image copied to clipboard.",
        verseTextCopied: "Verse text copied to clipboard.",
        favoriteSaved: "Saved to favorites!",
        loginToSave: "Login to save favorites.",
        login: "Login",
        errorSaving: "Error saving favorite.",
        copyImage: "Copy",
        share: "Share",
        favorite: "Favorite",
        readQuran: "Continue Reading in the Holy Quran",
        noContent: "No verse is available today. Please check back tomorrow."
    }
}

export default function VerseOfTheDayPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);

    const initialIndex = getDayOfYearIndex(FALLBACK_DAILY_VERSES.length);
    const [fallbackIdx, setFallbackIdx] = useState(initialIndex);
    const fallbackVerse = FALLBACK_DAILY_VERSES[initialIndex];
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

    const handleNextVerse = () => {
        const nextIdx = (fallbackIdx + 1) % FALLBACK_DAILY_VERSES.length;
        setFallbackIdx(nextIdx);
        const item = FALLBACK_DAILY_VERSES[nextIdx];
        setVerse({
            arabic: item.arabic,
            text_de: item.text_de,
            text_en: item.text_en,
            surah_de: item.surah_de,
            surah_en: item.surah_en,
            reference: item.reference,
        } as DailyContentItem);
    };

    const showLoginToast = () => {
        toast({
            title: c.loginToSave,
            variant: 'destructive',
            description: <Button variant="secondary" size="sm" asChild className="mt-2"><Link href="/login">{c.login}</Link></Button>,
        });
    }

    const formatVerseText = (item: DailyContentItem) =>
        `${item.arabic}\n\n"${language === 'de' ? item.text_de : item.text_en}"\n— ${c.surah} ${language === 'de' ? item.surah_de : item.surah_en} (${item.reference})`;

    const copyTextFallback = async (item: DailyContentItem) => {
        await navigator.clipboard.writeText(formatVerseText(item));
        toast({ description: c.verseTextCopied });
    };

    const handleShare = async () => {
        if (!postcardRef.current || !verse) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (blob) {
                const file = new File([blob], `verse-${verse.reference}.png`, { type: 'image/png' });
                const shareData = {
                    files: [file],
                    title: c.title,
                    text: `"${language === 'de' ? verse.text_de : verse.text_en}" - Quran ${verse.reference}`
                };
                if (navigator.share && navigator.canShare?.(shareData)) {
                    await navigator.share(shareData);
                    return;
                }
            }
            if (navigator.share) {
                await navigator.share({
                    title: c.title,
                    text: formatVerseText(verse),
                });
                return;
            }
            await copyTextFallback(verse);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') return;
            try {
                await copyTextFallback(verse);
            } catch {
                toast({ variant: 'destructive', description: c.shareError });
            }
        }
    };
    
    const handleCopyImage = async () => {
        if (!postcardRef.current || !verse) return;
        try {
            if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
                const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
                if (blob) {
                    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                    toast({ description: c.verseCopied });
                    return;
                }
            }
            await copyTextFallback(verse);
        } catch {
            try {
                await copyTextFallback(verse);
            } catch {
                toast({ variant: 'destructive', description: c.shareError });
            }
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

    const surahNumberMatch = verse?.reference?.match(/^(\d{1,3}):/);
    const quranHref = surahNumberMatch ? `/quran?surah=${surahNumberMatch[1]}` : '/quran';

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 flex flex-col items-center justify-center flex-grow">
            <header className="text-center mb-4 sm:mb-6 max-w-2xl">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                <p className="text-muted-foreground mt-2">{c.description}</p>
            </header>
             <div className="w-full max-w-2xl">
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
                                    <div className="space-y-6 w-full">
                                        {getSafeMediaUrl(verse.coverImageUrl || verse.imageUrl) && (
                                            <div className="w-full overflow-hidden rounded-lg mb-2 bg-muted">
                                                <img
                                                    src={getSafeMediaUrl(verse.coverImageUrl || verse.imageUrl)!}
                                                    alt={verse.imageAlt || c.title}
                                                    loading="lazy"
                                                    crossOrigin="anonymous"
                                                    className="w-full max-h-72 object-cover"
                                                />
                                            </div>
                                        )}
                                        <p dir="rtl" className="text-3xl font-quranic text-center tracking-wide leading-relaxed">{verse.arabic}</p>
                                        <p className="text-lg leading-relaxed text-foreground/90">&quot;{language === 'de' ? verse.text_de : verse.text_en}&quot;</p>
                                        <p className="text-sm text-muted-foreground">{c.surah} {language === 'de' ? verse.surah_de : verse.surah_en}, {verse.reference}</p>
                                    </div>
                                ) : <p className="text-muted-foreground">{c.noContent}</p>}
                            </div>
                             <div className="pt-4 mt-auto">
                                <Link href="/" className="inline-flex items-center" aria-label="Nejat Pro">
                                   <NejatLogo size="sm" />
                                </Link>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                
                <div className="w-full mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Button variant="outline" aria-label={c.newVerse} onClick={handleNextVerse}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        {c.newVerse}
                    </Button>
                    <Button variant="outline" aria-label={c.share} onClick={handleShare}>
                        <Share2 className="mr-2 h-4 w-4" />
                        {c.share}
                    </Button>
                     <Button variant="outline" aria-label={c.copyImage} onClick={handleCopyImage}>
                        <Copy className="mr-2 h-4 w-4" />
                        {c.copyImage}
                    </Button>
                    <Button variant="outline" aria-label={c.favorite} onClick={handleSaveFavorite} disabled={isSaving || loadingAuth}>
                       {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Heart className="mr-2 h-4 w-4" />}
                       {c.favorite}
                    </Button>
                </div>
                <div className="mt-6 text-center">
                    <Button asChild variant="link">
                        <Link href={quranHref}>
                            <BookOpen className="mr-2 h-4 w-4" />
                            {c.readQuran}
                        </Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
