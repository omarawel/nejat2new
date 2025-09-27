
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { User, Calendar, BookOpen, ArrowLeft, Share2, Loader2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { toBlob } from 'html-to-image';
import { useRef, useState, useEffect } from 'react';
import { getWeeklyKhutbah, type Khutbah } from '@/lib/khutbah';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/navigation';


const content = {
    de: {
        pageTitle: "Khutbah der Woche",
        pageDescription: "Eine wöchentliche Ansprache, um Wissen und Iman zu stärken.",
        backToFeatures: "Zurück zu den Funktionen",
        keyPoints: "Wichtige Punkte:",
        shareError: "Teilen wird von deinem Browser nicht unterstützt.",
        khutbahCopied: "Khutbah-Bild in die Zwischenablage kopiert.",
        loading: "Khutbah wird geladen...",
        noKhutbah: "Derzeit ist keine Khutbah verfügbar. Bitte schaue später wieder vorbei."
    },
    en: {
        pageTitle: "Khutbah of the Week",
        pageDescription: "A weekly sermon to strengthen knowledge and Iman.",
        backToFeatures: "Back to Features",
        keyPoints: "Key Points:",
        shareError: "Sharing is not supported by your browser.",
        khutbahCopied: "Khutbah image copied to clipboard.",
        loading: "Loading Khutbah...",
        noKhutbah: "No Khutbah is available at the moment. Please check back later."
    }
}


export default function KhutbahOfTheWeekPage() {
  const { language } = useLanguage();
  const c = content[language] || content.de;
  const { toast } = useToast();
  const postcardRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const [khutbah, setKhutbah] = useState<Khutbah | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = getWeeklyKhutbah((data) => {
        setKhutbah(data);
        setLoading(false);
    });
    return () => unsubscribe();
  }, []);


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

    const transformVideoUrl = (url: string) => {
        try {
            const urlObj = new URL(url);
            let videoId = null;

            if (urlObj.hostname === 'youtu.be') {
                // Handles short URLs like https://youtu.be/VIDEO_ID
                videoId = urlObj.pathname.substring(1);
            } else if (urlObj.hostname.includes('youtube.com') && urlObj.pathname === '/watch') {
                // Handles standard URLs like https://www.youtube.com/watch?v=VIDEO_ID
                videoId = urlObj.searchParams.get('v');
            }

            if (videoId) {
                return `https://www.youtube.com/embed/${videoId}`;
            }
            return url; // Return original URL if it's not a recognized YouTube format
        } catch (e) {
            return url; // Return original if URL is invalid
        }
    };

  return (
    <div className="container mx-auto px-4 py-8">
        <Button onClick={() => router.back()} variant="ghost" className="mb-8">
            <ArrowLeft className="mr-2 h-4 w-4" />
            {c.backToFeatures}
        </Button>
        <header className="text-center mb-12">
            <h1 className="text-4xl font-bold tracking-tight text-primary">
                {c.pageTitle}
            </h1>
            <p className="text-muted-foreground mt-2 text-lg">{c.pageDescription}</p>
        </header>
        
        {loading ? (
             <div className="max-w-3xl mx-auto">
                <Skeleton className="w-full aspect-video mb-4" />
                <Skeleton className="h-10 w-3/4 mb-2" />
                <Skeleton className="h-6 w-1/2 mb-6" />
                <Skeleton className="h-20 w-full mb-6" />
                <Skeleton className="h-24 w-full" />
             </div>
        ) : khutbah ? (
            <Card ref={postcardRef} className="max-w-3xl mx-auto shadow-lg bg-card">
                <CardHeader>
                    {khutbah.videoUrl && (
                        <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center mb-4 overflow-hidden">
                            <iframe
                                width="100%"
                                height="100%"
                                src={transformVideoUrl(khutbah.videoUrl)}
                                title="YouTube video player"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                            ></iframe>
                        </div>
                    )}
                    <CardTitle className="text-3xl">{khutbah.title}</CardTitle>
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span>{khutbah.speaker}</span>
                        </div>
                         <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            <span>{khutbah.date}</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="mb-6 whitespace-pre-wrap">{khutbah.summary}</p>
                    
                    <div className="bg-accent/50 p-4 rounded-md">
                         <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                            <BookOpen className="h-5 w-5" />
                            {c.keyPoints}
                        </h3>
                        <ul className="list-disc list-inside space-y-2">
                           {khutbah.points.map((point, index) => <li key={index}>{point}</li>)}
                        </ul>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button variant="outline" onClick={handleShare}>
                        <Share2 className="mr-2 h-4 w-4" />
                        Teilen
                    </Button>
                </CardFooter>
            </Card>
        ) : (
             <Card className="max-w-3xl mx-auto text-center p-8">
                <CardTitle>{c.noKhutbah}</CardTitle>
            </Card>
        )}
    </div>
  );
}
