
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
import { FALLBACK_PROPHET_POSTS, getDayOfYearIndex } from '@/lib/default-daily-content';


const content = {
    de: {
        title: "Post über den Propheten (ﷺ)",
        backToFeatures: "Zurück zu den Funktionen",
        newPost: "Neuer Beitrag",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        postCopied: "Post-Bild in die Zwischenablage kopiert.",
        favoriteSaved: "Als Favorit gespeichert!",
        loginToSave: "Anmelden, um Favoriten zu speichern.",
        errorSaving: "Fehler beim Speichern des Favoriten.",
        copyImage: "Bild kopieren",
        noContent: "Heute ist kein Beitrag verfügbar. Bitte schaue morgen wieder vorbei."
    },
    en: {
        title: "Post about the Prophet (ﷺ)",
        backToFeatures: "Back to Features",
        newPost: "New Post",
        shareError: "Sharing is not supported by your browser.",
        postCopied: "Post image copied to clipboard.",
        favoriteSaved: "Saved to favorites!",
        loginToSave: "Login to save favorites.",
        errorSaving: "Error saving favorite.",
        copyImage: "Copy Image",
        noContent: "No post is available today. Please check back tomorrow."
    }
}


export default function ProphetPostOfTheDayPage() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    const { toast } = useToast();
    const [user] = useAuthState(auth);

    const fallbackPost = FALLBACK_PROPHET_POSTS[getDayOfYearIndex(FALLBACK_PROPHET_POSTS.length)];
    const [post, setPost] = useState<DailyContentItem | null>({
        title_de: fallbackPost.title_de,
        title_en: fallbackPost.title_en,
        content_de: fallbackPost.content_de,
        content_en: fallbackPost.content_en,
        source_de: fallbackPost.source_de,
        source_en: fallbackPost.source_en,
    } as DailyContentItem);
    const [loading, setLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const postcardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        getTodaysContent('prophet-post').then(item => {
            if (item) {
                setPost(item);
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
        if (!postcardRef.current || !post) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;

            const file = new File([blob], `post.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: language === 'de' ? post.title_de : post.title_en,
                });
            } else {
                 await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                toast({ description: c.postCopied });
            }
        } catch (error) {
            console.error('Error sharing:', error);
            toast({ variant: 'destructive', description: c.shareError });
        }
    };

    const handleCopyImage = async () => {
        if (!postcardRef.current || !post) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            toast({ description: c.postCopied });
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
        if (!post) return;
        setIsSaving(true);
        const textToSave = `**${language === 'de' ? post.title_de : post.title_en}**\n\n${language === 'de' ? post.content_de : post.content_en}\n\n*Source: ${language === 'de' ? post.source_de : post.source_en}*`;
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
                    className="w-full shadow-2xl bg-card border-amber-200/50 dark:border-amber-800/50 bg-paper-texture"
                >
                    <CardContent className="p-2">
                        <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-8 min-h-[400px] flex flex-col items-center justify-center text-center bg-transparent">
                            <div className="flex-grow flex flex-col items-center justify-center">
                                <h2 className="font-serif text-2xl font-bold mb-2 text-primary">{c.title}</h2>
                                {loading ? (
                                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                ) : post ? (
                                    <div className="space-y-4 w-full">
                                        {getSafeMediaUrl(post.coverImageUrl || post.imageUrl) && (
                                            <div className="w-full overflow-hidden rounded-lg mb-2 bg-muted">
                                                <img
                                                    src={getSafeMediaUrl(post.coverImageUrl || post.imageUrl)!}
                                                    alt={post.imageAlt || (language === 'de' ? post.title_de : post.title_en) || c.title}
                                                    loading="lazy"
                                                    crossOrigin="anonymous"
                                                    className="w-full max-h-72 object-cover"
                                                />
                                            </div>
                                        )}
                                        <h3 className="text-xl font-semibold text-foreground">{language === 'de' ? post.title_de : post.title_en}</h3>
                                        <p className="text-base leading-relaxed text-muted-foreground">{language === 'de' ? post.content_de : post.content_en}</p>
                                        <p className="text-sm text-muted-foreground/80 italic">Source: {language === 'de' ? post.source_de : post.source_en}</p>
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
                {user && <div className="w-full mt-4 grid grid-cols-3 gap-2">
                     <Button variant="outline" aria-label="Share" onClick={handleShare}>
                        <Share2 className="h-5 w-5" />
                    </Button>
                     <Button variant="outline" aria-label="Copy Image" onClick={handleCopyImage}>
                        <Copy className="h-5 w-5" />
                    </Button>
                    <Button variant="outline" aria-label="Favorite" onClick={handleSaveFavorite} disabled={isSaving}>
                       {isSaving ? <Loader2 className="h-5 w-5 animate-spin"/> : <Heart className="h-5 w-5" />}
                    </Button>
                </div>}
            </div>
        </div>
    );
}
