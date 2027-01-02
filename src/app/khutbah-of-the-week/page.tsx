
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { User, Calendar, Share2, Mic, BookOpen } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { useToast } from '@/hooks/use-toast';
import { toBlob } from 'html-to-image';
import { useRef, useState, useEffect } from 'react';
import { getWeeklyKhutbah, type Khutbah } from '@/lib/khutbah';
import { getSafeMediaUrl } from '@/lib/daily-content';
import { FALLBACK_KHUTBAH } from '@/lib/default-daily-content';
import { Skeleton } from '@/components/ui/skeleton';
import { transformYouTubeUrl } from '@/lib/utils';
import { KhutbahLiveTranscriber } from '@/components/khutbah/khutbah-live-transcriber';

const content = {
    de: {
        pageTitle: "Jumu'ah Khutbah & Live-Übersetzer",
        pageDescription: "Freitagsansprachen live transkribieren & übersetzen (z. B. Arabisch → Deutsch/Englisch/Türkisch) sowie die wöchentliche Khutbah lesen.",
        tabLive: "Live-Transkription & Übersetzer",
        tabWeekly: "Khutbah der Woche",
        keyPoints: "Wichtige Punkte:",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        khutbahCopied: "Khutbah-Bild in die Zwischenablage kopiert.",
        loading: "Khutbah wird geladen...",
        shareButton: "Teilen",
        noKhutbah: "Derzeit ist keine Khutbah verfügbar. Bitte schaue später wieder vorbei."
    },
    en: {
        pageTitle: "Jumu'ah Khutbah & Live Translator",
        pageDescription: "Transcribe and translate Friday sermons live (e.g. Arabic → English/German/Turkish) and read the weekly Khutbah.",
        tabLive: "Live Transcription & Translator",
        tabWeekly: "Khutbah of the Week",
        keyPoints: "Key Points:",
        shareError: "Sharing is not supported by your browser.",
        khutbahCopied: "Khutbah image copied to clipboard.",
        loading: "Loading Khutbah...",
        shareButton: "Share",
        noKhutbah: "No Khutbah is available at the moment. Please check back later."
    }
}

export default function KhutbahOfTheWeekPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const { toast } = useToast();
  const postcardRef = useRef<HTMLDivElement>(null);

  const [khutbah, setKhutbah] = useState<Khutbah | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = getWeeklyKhutbah((data) => {
        if (data) {
            setKhutbah(data);
        }
        setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const displayKhutbah = khutbah || {
    title: language === 'de' ? FALLBACK_KHUTBAH.title_de : FALLBACK_KHUTBAH.title_en,
    speaker: FALLBACK_KHUTBAH.speaker,
    date: FALLBACK_KHUTBAH.date,
    summary: language === 'de' ? FALLBACK_KHUTBAH.summary_de : FALLBACK_KHUTBAH.summary_en,
    points: language === 'de' ? FALLBACK_KHUTBAH.points_de : FALLBACK_KHUTBAH.points_en,
    videoUrl: undefined,
    imageUrl: null,
    coverImageUrl: null,
    imageAlt: null,
  };
  const khutbahImageUrl = getSafeMediaUrl(displayKhutbah.coverImageUrl || displayKhutbah.imageUrl);

   const handleShare = async () => {
        if (!postcardRef.current) return;
        try {
            const blob = await toBlob(postcardRef.current, { pixelRatio: 2 });
            if (!blob) return;

            const file = new File([blob], 'khutbah.png', { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: c.pageTitle,
                });
            } else {
                 await navigator.clipboard.write([
                    new ClipboardItem({ 'image/png': blob })
                ]);
                toast({ description: c.khutbahCopied });
            }
        } catch (error) {
            console.error('Error sharing:', error);
            toast({ variant: 'destructive', description: c.shareError });
        }
    };

  return (
    <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10 max-w-5xl space-y-5 sm:space-y-6">
        <header className="text-center">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
                {c.pageTitle}
            </h1>
            <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-3xl mx-auto">
                {c.pageDescription}
            </p>
        </header>

        <Tabs defaultValue="live" className="w-full space-y-6">
            <div className="flex justify-center">
                <TabsList className="grid grid-cols-2 w-full max-w-lg h-11 p-1 bg-muted/60 border border-border rounded-xl">
                    <TabsTrigger
                        value="live"
                        className="rounded-lg text-xs sm:text-sm font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
                    >
                        <Mic className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{c.tabLive}</span>
                    </TabsTrigger>
                    <TabsTrigger
                        value="weekly"
                        className="rounded-lg text-xs sm:text-sm font-semibold gap-1.5 data-[state=active]:bg-background data-[state=active]:shadow-xs"
                    >
                        <BookOpen className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{c.tabWeekly}</span>
                    </TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="live" className="focus-visible:outline-none">
                <KhutbahLiveTranscriber />
            </TabsContent>

            <TabsContent value="weekly" className="focus-visible:outline-none">
                {loading ? (
                     <div className="max-w-3xl mx-auto">
                        <Skeleton className="w-full aspect-video mb-4" />
                        <Skeleton className="h-10 w-3/4 mb-2" />
                        <Skeleton className="h-6 w-1/2 mb-6" />
                        <Skeleton className="h-20 w-full mb-6" />
                        <Skeleton className="h-24 w-full" />
                     </div>
                ) : (
                    <Card ref={postcardRef} className="max-w-3xl mx-auto shadow-lg bg-card">
                        <CardHeader>
                            {khutbahImageUrl && (
                                <div className="w-full overflow-hidden rounded-lg mb-4 bg-muted">
                                    <img
                                        src={khutbahImageUrl}
                                        alt={displayKhutbah.imageAlt || displayKhutbah.title}
                                        loading="lazy"
                                        crossOrigin="anonymous"
                                        className="w-full max-h-[380px] object-cover"
                                    />
                                </div>
                            )}
                            {displayKhutbah.videoUrl && (
                                <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        src={transformYouTubeUrl(displayKhutbah.videoUrl)}
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                    ></iframe>
                                </div>
                            )}
                            <CardTitle className="text-3xl">{displayKhutbah.title}</CardTitle>
                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <User className="h-4 w-4" />
                                    <span>{displayKhutbah.speaker}</span>
                                </div>
                                 <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    <span>{displayKhutbah.date}</span>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="mb-6 whitespace-pre-wrap leading-relaxed">{displayKhutbah.summary}</p>
                            
                            <div className="bg-accent/50 p-4 rounded-md">
                                 <h3 className="font-semibold text-lg mb-2">
                                    {c.keyPoints}
                                </h3>
                                <ul className="list-disc list-inside space-y-2">
                                   {displayKhutbah.points.map((point, index) => <li key={index}>{point}</li>)}
                                </ul>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button variant="outline" onClick={handleShare}>
                                <Share2 className="mr-2 h-4 w-4" />
                                {c.shareButton}
                            </Button>
                        </CardFooter>
                    </Card>
                )}
            </TabsContent>
        </Tabs>
    </div>
  );
}
