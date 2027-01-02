
"use client"

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, BookOpen, Loader2, Share2, Copy, Heart, MessageSquareQuote } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { addFavorite } from '@/lib/favorites';
import { toBlob } from 'html-to-image';
import { NejatLogo } from '@/components/nejat-logo';
import { getSafeMediaUrl, getTodaysContent, type DailyContentItem } from '@/lib/daily-content';
import { FALLBACK_DAILY_HADITHS, getDayOfYearIndex } from '@/lib/default-daily-content';

const content = {
    de: {
        title: "Hadith des Tages",
        subtitle: "Tägliche Weisheit aus der authentischen Sunnah des Propheten Muhammad (ﷺ).",
        backToFeatures: "Zurück zu den Funktionen",
        newHadith: "Weiterer Hadith",
        narrated: "Überliefert von",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        hadithCopied: "Hadith-Bild in die Zwischenablage kopiert.",
        hadithTextCopied: "Hadith als Text in die Zwischenablage kopiert.",
        favoriteSaved: "Als Favorit gespeichert!",
        loginToSave: "Anmelden, um Favoriten zu speichern.",
        login: "Anmelden",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        copyImage: "Kopieren",
        share: "Teilen",
        favorite: "Favorit",
        exploreCollection: "Zur vollständigen Hadith-Sammlung"
    },
    en: {
        title: "Hadith of the Day",
        subtitle: "Daily wisdom drawn from the authentic Sunnah of Prophet Muhammad (ﷺ).",
        backToFeatures: "Back to Features",
        newHadith: "Another Hadith",
        narrated: "Narrated by",
        shareError: "Sharing is not supported by your browser.",
        hadithCopied: "Hadith image copied to clipboard.",
        hadithTextCopied: "Hadith text copied to clipboard.",
        favoriteSaved: "Saved to favorites!",
        loginToSave: "Login to save favorites.",
        login: "Login",
        errorSaving: "Error saving favorite.",
        copyImage: "Copy",
        share: "Share",
        favorite: "Favorite",
        exploreCollection: "Explore Full Hadith Collection"
    }
}

export default function HadithOfTheDayPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const { toast } = useToast();
    const [user] = useAuthState(auth);

    const initialIndex = getDayOfYearIndex(FALLBACK_DAILY_HADITHS.length);
    const [fallbackIdx, setFallbackIdx] = useState(initialIndex);
    const fallbackHadith = FALLBACK_DAILY_HADITHS[initialIndex];
    const [hadith, setHadith] = useState<DailyContentItem | null>({
        arabic: fallbackHadith.arabic,
        text_de: fallbackHadith.text_de,
        text_en: fallbackHadith.text_en,
        author_de: fallbackHadith.author_de,
        author_en: fallbackHadith.author_en,
        reference: fallbackHadith.reference,
    } as DailyContentItem);
    const [loading, setLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const postcardRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        getTodaysContent('hadith').then(item => {
            if (item) {
                setHadith(item);
            }
            setLoading(false);
        }).catch(() => setLoading(false));
    }, []);

    const handleNextHadith = () => {
        const nextIdx = (fallbackIdx + 1) % FALLBACK_DAILY_HADITHS.length;
        setFallbackIdx(nextIdx);
        const item = FALLBACK_DAILY_HADITHS[nextIdx];
        setHadith({
            arabic: item.arabic,
            text_de: item.text_de,
            text_en: item.text_en,
            author_de: item.author_de,
            author_en: item.author_en,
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

    const formatHadithText = (item: DailyContentItem) =>
        `${item.arabic}\n\n"${language === 'de' ? item.text_de : item.text_en}"\n— ${language === 'de' ? item.author_de : item.author_en} [${item.reference}]`;

    const copyTextFallback = async (item: DailyContentItem) => {
        await navigator.clipboard.writeText(formatHadithText(item));
        toast({ description: c.hadithTextCopied });
    };

    const handleShare = async () => {
        if (!postcardRef.current || !hadith) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (blob) {
                const file = new File([blob], `hadith-${hadith.reference}.png`, { type: 'image/png' });
                if (navigator.share && navigator.canShare?.({ files: [file] })) {
                    await navigator.share({
                        files: [file],
                        title: c.title,
                    });
                    return;
                }
            }
            if (navigator.share) {
                await navigator.share({
                    title: c.title,
                    text: formatHadithText(hadith),
                });
                return;
            }
            await copyTextFallback(hadith);
        } catch (error) {
            if (error instanceof Error && error.name === 'AbortError') return;
            try {
                await copyTextFallback(hadith);
            } catch {
                toast({ variant: 'destructive', description: c.shareError });
            }
        }
    };
    
    const handleCopyImage = async () => {
        if (!postcardRef.current || !hadith) return;
        try {
            if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
                const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
                if (blob) {
                    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                    toast({ description: c.hadithCopied });
                    return;
                }
            }
            await copyTextFallback(hadith);
        } catch {
            try {
                await copyTextFallback(hadith);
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
        if (!hadith) return;
        setIsSaving(true);
        const textToSave = `"${language === 'de' ? hadith.text_de : hadith.text_en}" - ${language === 'de' ? hadith.author_de : hadith.author_en} (${hadith.reference})`;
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
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 flex flex-col items-center justify-center flex-grow">
            <header className="text-center mb-4 sm:mb-6 max-w-2xl">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                <p className="text-muted-foreground mt-2">{c.subtitle}</p>
            </header>
            <div className="w-full max-w-2xl">
                <Card 
                    ref={postcardRef} 
                    className="w-full text-center shadow-2xl bg-card border-amber-200/50 dark:border-amber-800/50 bg-paper-texture"
                >
                    <CardContent className="p-2">
                        <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-6 min-h-[300px] flex flex-col items-center justify-center">
                           <div className="flex-grow flex flex-col items-center justify-center">
                                <CardTitle className="text-xl font-bold mb-2">{c.title}</CardTitle>
                                <p className="text-xs text-muted-foreground mb-4">{c.subtitle}</p>
                                {loading ? (
                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                ) : hadith ? (
                                    <div className="space-y-4 w-full">
                                        {getSafeMediaUrl(hadith.coverImageUrl || hadith.imageUrl) && (
                                            <div className="w-full overflow-hidden rounded-lg mb-2 bg-muted">
                                                <img
                                                    src={getSafeMediaUrl(hadith.coverImageUrl || hadith.imageUrl)!}
                                                    alt={hadith.imageAlt || c.title}
                                                    loading="lazy"
                                                    crossOrigin="anonymous"
                                                    className="w-full max-h-72 object-cover"
                                                />
                                            </div>
                                        )}
                                        <p dir="rtl" className="text-2xl md:text-3xl font-quranic text-center tracking-wide leading-relaxed">{hadith.arabic}</p>
                                        <p className="text-base md:text-lg leading-relaxed text-foreground/90">&quot;{language === 'de' ? hadith.text_de : hadith.text_en}&quot;</p>
                                        <p className="text-sm text-muted-foreground">{c.narrated} {language === 'de' ? hadith.author_de : hadith.author_en} [{hadith.reference}]</p>
                                    </div>
                                ) : null}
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
                    <Button variant="outline" aria-label={c.newHadith} onClick={handleNextHadith}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        {c.newHadith}
                    </Button>
                    <Button variant="outline" aria-label={c.share} onClick={handleShare}>
                        <Share2 className="mr-2 h-4 w-4" />
                        {c.share}
                    </Button>
                     <Button variant="outline" aria-label={c.copyImage} onClick={handleCopyImage}>
                        <Copy className="mr-2 h-4 w-4" />
                        {c.copyImage}
                    </Button>
                    <Button variant="outline" aria-label={c.favorite} onClick={handleSaveFavorite} disabled={isSaving}>
                       {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Heart className="mr-2 h-4 w-4" />}
                       {c.favorite}
                    </Button>
                </div>
                <div className="mt-6 text-center">
                    <Button asChild variant="link">
                        <Link href="/hadith">{c.exploreCollection}</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
