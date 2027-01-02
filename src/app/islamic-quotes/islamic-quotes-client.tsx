
"use client"

import { useEffect, useState, useCallback, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, MessageSquareQuote, Loader2, Share2, Heart, Copy } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { addFavorite } from '@/lib/favorites';
import { toBlob } from 'html-to-image';
import { NejatLogo } from '@/components/nejat-logo';
import { getSafeMediaUrl, getTodaysContent, type DailyContentItem } from '@/lib/daily-content';

const content = {
    de: {
        title: "Inspirierende Zitate",
        description: "Eine tägliche Dosis Weisheit von großen Gelehrten und Denkern des Islam, um die Seele zu nähren und den Geist zu inspirieren.",
        backToFeatures: "Zurück zu den Funktionen",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        quoteCopied: "Zitat-Bild in die Zwischenablage kopiert.",
        favoriteSaved: "Als Favorit gespeichert!",
        loginToSave: "Anmelden, um Favoriten zu speichern.",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        copyImage: "Bild kopieren",
        noContent: "Heute ist kein Zitat verfügbar. Bitte schaue morgen wieder vorbei."
    },
    en: {
        title: "Inspirational Quotes",
        description: "A daily dose of wisdom from great scholars and thinkers of Islam to nourish the soul and inspire the mind.",
        backToFeatures: "Back to Features",
        shareError: "Sharing is not supported by your browser.",
        quoteCopied: "Quote image copied to clipboard.",
        favoriteSaved: "Saved to favorites!",
        loginToSave: "Login to save favorites.",
        errorSaving: "Error saving favorite.",
        copyImage: "Copy Image",
        noContent: "No quote is available today. Please check back tomorrow."
    }
}

export default function IslamicQuotesClientPage() {
    const { language } = useLanguage();
    const c = content[language];
    const { toast } = useToast();
    const [user, loadingAuth] = useAuthState(auth);

    const [quote, setQuote] = useState<DailyContentItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const postcardRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        getTodaysContent('quote').then(item => {
            setQuote(item);
            setLoading(false);
        });
    }, []);

    const showLoginToast = () => {
        toast({
            title: c.loginToSave,
            variant: 'destructive',
            description: <Button variant="secondary" size="sm" asChild className="mt-2"><Link href="/login">Login</Link></Button>,
        });
    }

    const handleShare = async () => {
        if (!postcardRef.current || !quote) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;

            const file = new File([blob], `quote.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: c.title,
                });
            } else {
                 await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                toast({ description: c.quoteCopied });
            }
        } catch (error) {
            console.error('Error sharing:', error);
            toast({ variant: 'destructive', description: c.shareError });
        }
    };
    
    const handleCopyImage = async () => {
        if (!postcardRef.current || !quote) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            toast({ description: c.quoteCopied });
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
        if (!quote) return;
        setIsSaving(true);
        const textToSave = `"${language === 'de' ? quote.text_de : quote.text_en}" - ${language === 'de' ? quote.author_de : quote.author_en}`;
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
            <div className="w-full max-w-2xl">
                <Card 
                    ref={postcardRef}
                    className="w-full text-center shadow-2xl bg-card border-amber-200/50 dark:border-amber-800/50 bg-paper-texture"
                >
                     <CardContent className="p-2">
                        <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-8 min-h-[300px] flex flex-col items-center justify-center">
                            <MessageSquareQuote className="h-12 w-12 text-amber-600 dark:text-amber-400 mb-4" />
                            {loading ? (
                                <div className="space-y-4 w-full">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
                                </div>
                            ) : quote ? (
                                <div className="space-y-4 w-full">
                                    {getSafeMediaUrl(quote.coverImageUrl || quote.imageUrl) && (
                                        <div className="w-full overflow-hidden rounded-lg mb-2 bg-muted">
                                            <img
                                                src={getSafeMediaUrl(quote.coverImageUrl || quote.imageUrl)!}
                                                alt={quote.imageAlt || c.title}
                                                loading="lazy"
                                                crossOrigin="anonymous"
                                                className="w-full max-h-72 object-cover"
                                            />
                                        </div>
                                    )}
                                    <blockquote className="space-y-4">
                                        <p className="text-xl md:text-2xl leading-relaxed text-foreground/90">&quot;{language === 'de' ? quote.text_de : quote.text_en}&quot;</p>
                                        <footer className="text-base text-muted-foreground">- {language === 'de' ? quote.author_de : quote.author_en}</footer>
                                    </blockquote>
                                </div>
                            ) :  <p className="text-muted-foreground">{c.noContent}</p>}
                        </div>
                    </CardContent>
                    <CardFooter className="justify-center p-2">
                       <Link href="/" className="inline-flex items-center" aria-label="Nejat Pro">
                           <NejatLogo size="sm" />
                       </Link>
                    </CardFooter>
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
