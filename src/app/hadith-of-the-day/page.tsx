
"use client"

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, BookOpen, Loader2, ArrowLeft, Share2, Copy, Heart, MessageSquareQuote } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { addFavorite } from '@/lib/favorites';
import { toBlob } from 'html-to-image';
import { Badge } from '@/components/ui/badge';
import { Moon } from 'lucide-react';
import { getDailyContent, type DailyContentItem } from '@/lib/daily-content';

const content = {
    de: {
        title: "Hadith des Tages",
        backToFeatures: "Zurück zu den Funktionen",
        newHadith: "Neuer Hadith",
        narrated: "Überliefert von",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        hadithCopied: "Hadith-Bild in die Zwischenablage kopiert.",
        favoriteSaved: "Als Favorit gespeichert!",
        loginToSave: "Anmelden, um Favoriten zu speichern.",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        copyImage: "Bild kopieren",
        noContent: "Heute ist kein Hadith verfügbar. Bitte schaue morgen wieder vorbei."
    },
    en: {
        title: "Hadith of the Day",
        backToFeatures: "Back to Features",
        newHadith: "New Hadith",
        narrated: "Narrated by",
        shareError: "Sharing is not supported by your browser.",
        hadithCopied: "Hadith image copied to clipboard.",
        favoriteSaved: "Saved to favorites!",
        loginToSave: "Login to save favorites.",
        errorSaving: "Error saving favorite.",
        copyImage: "Copy Image",
        noContent: "No hadith is available today. Please check back tomorrow."
    }
}

const getDailyIndex = (arrayLength: number) => {
    if (arrayLength === 0) return 0;
    const today = new Date();
    const dayOfYear = Math.floor((today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    return dayOfYear % arrayLength;
};

export default function HadithOfTheDayPage() {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [user] = useAuthState(auth);

    const [hadith, setHadith] = useState<DailyContentItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const postcardRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const unsubscribe = getDailyContent('hadith', (items) => {
            if (items.length > 0) {
                const dailyIndex = getDailyIndex(items.length);
                setHadith(items[dailyIndex]);
            }
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const showLoginToast = () => {
        toast({
            title: c.loginToSave,
            variant: 'destructive',
            description: <Button variant="secondary" size="sm" asChild className="mt-2"><Link href="/login">Login</Link></Button>,
        });
    }

    const handleShare = async () => {
        if (!postcardRef.current || !hadith) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;

            const file = new File([blob], `hadith-${hadith.reference}.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: c.title,
                });
            } else {
                 await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                toast({ description: c.hadithCopied });
            }
        } catch (error) {
            console.error('Error sharing:', error);
            toast({ variant: 'destructive', description: c.shareError });
        }
    };
    
    const handleCopyImage = async () => {
        if (!postcardRef.current || !hadith) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            toast({ description: c.hadithCopied });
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
                    className="w-full text-center shadow-2xl bg-card border-amber-200/50 dark:border-amber-800/50 bg-paper-texture"
                >
                    <CardContent className="p-2">
                        <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-6 min-h-[300px] flex flex-col items-center justify-center">
                           <div className="flex-grow flex flex-col items-center justify-center">
                                <CardTitle className="text-xl font-bold mb-4">{c.title}</CardTitle>
                                {loading ? (
                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                ) : hadith ? (
                                    <div className="space-y-4">
                                        <p className="text-2xl md:text-3xl font-quranic text-center tracking-wide leading-relaxed">{hadith.arabic}</p>
                                        <p className="text-base md:text-lg leading-relaxed text-foreground/90">&quot;{language === 'de' ? hadith.text_de : hadith.text_en}&quot;</p>
                                        <p className="text-sm text-muted-foreground">{c.narrated} {language === 'de' ? hadith.author_de : hadith.author_en} [{hadith.reference}]</p>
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
                    <Button variant="outline" aria-label="Favorite" onClick={handleSaveFavorite} disabled={isSaving}>
                       {isSaving ? <Loader2 className="h-5 w-5 animate-spin"/> : <Heart className="h-5 w-5" />}
                    </Button>
                </div>
            </div>
        </div>
    );
}
