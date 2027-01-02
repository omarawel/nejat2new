
"use client"

import { useEffect, useState, useRef } from "react";
import { getSafeMediaUrl, getTodaysContent, DailyContentItem } from "@/lib/daily-content";
import { Card, CardContent } from "./ui/card";
import { useLanguage } from "./language-provider";
import { Loader2, BookOpen, Quote, Share2, Copy, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "./ui/badge";
import { NejatLogo } from "@/components/nejat-logo";
import { ramadan30Days } from "@/lib/ramadan-data";
import { Button } from "./ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { addFavorite } from "@/lib/favorites";
import { toBlob } from "html-to-image";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const content = {
  de: {
    title: "Ramadan Info des Tages",
    description: "Tägliche Inspiration für den gesegneten Monat.",
    verseTitle: "Koranvers",
    hadithTitle: "Hadith",
    loading: "Lade Ramadan-Infos...",
    noContent: "Derzeit keine Ramadan-Infos verfügbar.",
    surah: "Sure",
    shareError: "Teilen wird von deinem Browser nicht unterstützt.",
    copied: "Bild kopiert!",
    favoriteSaved: "Als Favorit gespeichert!",
    loginToSave: "Anmelden zum Speichern",
    loginToShare: "Anmelden zum Teilen",
    narrated: "Überliefert von"
  },
  en: {
    title: "Ramadan Daily Info",
    description: "Daily inspiration for the blessed month.",
    verseTitle: "Quran Verse",
    hadithTitle: "Hadith",
    loading: "Loading Ramadan info...",
    noContent: "No Ramadan info available today.",
    surah: "Surah",
    shareError: "Sharing is not supported by your browser.",
    copied: "Image copied!",
    favoriteSaved: "Saved to favorites!",
    loginToSave: "Login to save",
    loginToShare: "Login to share",
    narrated: "Narrated by"
  }
};

export function DailyRamadanInfo() {
  const { language } = useLanguage();
  const c = content[language];
  const isMobile = useIsMobile();
  
  const [verse, setVerse] = useState<DailyContentItem | null>(null);
  const [hadith, setHadith] = useState<DailyContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  const verseCardRef = useRef<HTMLDivElement>(null);
  const hadithCardRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [user] = useAuthState(auth);
  const [isSavingVerse, setIsSavingVerse] = useState(false);
  const [isSavingHadith, setIsSavingHadith] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [todayVerse, todayHadith] = await Promise.all([
          getTodaysContent('ramadan-verse'),
          getTodaysContent('ramadan-hadith')
        ]);

        if (todayVerse) {
          setVerse(todayVerse);
        }
        if (todayHadith) {
          setHadith(todayHadith);
        }

        if (!todayVerse || !todayHadith) {
          const now = new Date();
          const start = new Date(now.getFullYear(), 0, 0);
          const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
          const oneDay = 1000 * 60 * 60 * 24;
          const dayOfYear = Math.floor(diff / oneDay);
          const dailyIndex = dayOfYear % 30;
          
          const staticData = ramadan30Days[dailyIndex];
          
          if (!todayVerse) {
            setVerse({
              arabic: staticData.verse.arabic,
              text_de: staticData.verse.text_de,
              text_en: staticData.verse.text_en,
              surah_de: staticData.verse.surah_de,
              surah_en: staticData.verse.surah_en,
              reference: staticData.verse.reference,
              publishDate: {} as any,
              createdAt: {} as any
            });
          }
          
          if (!todayHadith) {
            setHadith({
              arabic: staticData.hadith.arabic,
              text_de: staticData.hadith.text_de,
              text_en: staticData.hadith.text_en,
              author_de: staticData.hadith.author_de,
              author_en: staticData.hadith.author_en,
              reference: staticData.hadith.reference,
              publishDate: {} as any,
              createdAt: {} as any
            });
          }
        }
      } catch (error) {
        console.error("Error fetching Ramadan content:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showLoginToast = (title: string) => {
    toast({
      title: title,
      variant: 'destructive',
      description: <Button variant="secondary" size="sm" asChild className="mt-2"><Link href="/login">Login</Link></Button>,
    });
  }

  const handleShare = async (ref: React.RefObject<HTMLDivElement>, title: string) => {
    if (!user) {
      showLoginToast(c.loginToShare);
      return;
    }
    if (!ref.current) return;
    try {
      const blob = await toBlob(ref.current, { pixelRatio: 2, backgroundColor: 'hsl(var(--background))' });
      if (!blob) return;

      const file = new File([blob], 'ramadan-info.png', { type: 'image/png' });
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: title,
        });
      } else {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        toast({ description: c.copied });
      }
    } catch (error) {
      console.error('Error sharing:', error);
      toast({ variant: 'destructive', description: c.shareError });
    }
  };

  const handleCopyImage = async (ref: React.RefObject<HTMLDivElement>) => {
    if (!user) {
      showLoginToast(c.loginToShare);
      return;
    }
    if (!ref.current) return;
    try {
      const blob = await toBlob(ref.current, { pixelRatio: 2, backgroundColor: 'hsl(var(--background))' });
      if (!blob) return;
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      toast({ description: c.copied });
    } catch (error) {
      console.error('Error copying image:', error);
      toast({ variant: 'destructive', description: c.shareError });
    }
  };

  const handleSaveFavorite = async (text: string, type: 'verse' | 'hadith') => {
    if (!user) {
      showLoginToast(c.loginToSave);
      return;
    }
    const setIsSaving = type === 'verse' ? setIsSavingVerse : setIsSavingHadith;
    setIsSaving(true);
    try {
      await addFavorite(user.uid, text);
      toast({ title: c.favoriteSaved });
    } catch (error) {
      console.error("Error saving favorite:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">{c.loading}</p>
      </div>
    );
  }

  if (!verse && !hadith) {
    return null; 
  }

  const VerseContent = () => verse && (
    <div className="flex flex-col gap-3 h-full">
      <Card ref={verseCardRef} className="border-amber-200/50 dark:border-amber-800/50 bg-paper-texture shadow-lg h-full overflow-hidden">
        <CardContent className="p-2 h-full">
          <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-6 h-full flex flex-col items-center justify-center text-center">
            <div className="flex justify-between items-start w-full mb-4">
              <Badge variant="outline" className="bg-primary text-primary-foreground border-none">
                <BookOpen className="mr-1 h-3 w-3" />
                {c.verseTitle}
              </Badge>
            </div>
            <div className="flex-grow flex flex-col justify-center items-center gap-4 w-full">
              {getSafeMediaUrl(verse.coverImageUrl || verse.imageUrl) && (
                <div className="w-full overflow-hidden rounded-lg bg-muted">
                  <img
                    src={getSafeMediaUrl(verse.coverImageUrl || verse.imageUrl)!}
                    alt={verse.imageAlt || c.verseTitle}
                    loading="lazy"
                    crossOrigin="anonymous"
                    className="w-full max-h-56 object-cover"
                  />
                </div>
              )}
              <p className="text-2xl font-quranic leading-relaxed">{verse.arabic}</p>
              <p className="text-lg italic">&quot;{language === 'de' ? verse.text_de : verse.text_en}&quot;</p>
              <p className="text-sm text-muted-foreground font-medium">
                {c.surah} {language === 'de' ? verse.surah_de : verse.surah_en}, {verse.reference}
              </p>
            </div>
            <div className="pt-4 mt-auto">
              <NejatLogo size="sm" />
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" size="sm" onClick={() => handleShare(verseCardRef, c.verseTitle)} className="bg-background/50">
          <Share2 className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleCopyImage(verseCardRef)} className="bg-background/50">
          <Copy className="h-4 w-4" />
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => handleSaveFavorite(`Quran, ${language === 'de' ? verse.surah_de : verse.surah_en} ${verse.reference}: ${language === 'de' ? verse.text_de : verse.text_en}`, 'verse')} 
          disabled={isSavingVerse}
          className="bg-background/50"
        >
          {isSavingVerse ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );

  const HadithContent = () => hadith && (
    <div className="flex flex-col gap-3 h-full">
      <Card ref={hadithCardRef} className="border-amber-200/50 dark:border-amber-800/50 bg-paper-texture shadow-lg h-full overflow-hidden">
        <CardContent className="p-2 h-full">
          <div className="border-4 border-amber-300 dark:border-amber-800 rounded-md p-6 h-full flex flex-col items-center justify-center text-center">
            <div className="flex justify-between items-start w-full mb-4">
              <Badge variant="outline" className="bg-primary text-primary-foreground border-none">
                <Quote className="mr-1 h-3 w-3" />
                {c.hadithTitle}
              </Badge>
            </div>
            <div className="flex-grow flex flex-col justify-center items-center gap-4 w-full">
              {getSafeMediaUrl(hadith.coverImageUrl || hadith.imageUrl) && (
                <div className="w-full overflow-hidden rounded-lg bg-muted">
                  <img
                    src={getSafeMediaUrl(hadith.coverImageUrl || hadith.imageUrl)!}
                    alt={hadith.imageAlt || c.hadithTitle}
                    loading="lazy"
                    crossOrigin="anonymous"
                    className="w-full max-h-56 object-cover"
                  />
                </div>
              )}
              {hadith.arabic && <p className="text-2xl font-quranic leading-relaxed">{hadith.arabic}</p>}
              <p className="text-lg italic">&quot;{language === 'de' ? hadith.text_de : hadith.text_en}&quot;</p>
              <p className="text-sm text-muted-foreground font-medium">
                — {language === 'de' ? hadith.author_de : hadith.author_en} {hadith.reference && `[${hadith.reference}]`}
              </p>
            </div>
            <div className="pt-4 mt-auto">
              <NejatLogo size="sm" />
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-3 gap-2">
        <Button variant="outline" size="sm" onClick={() => handleShare(hadithCardRef, c.hadithTitle)} className="bg-background/50">
          <Share2 className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleCopyImage(hadithCardRef)} className="bg-background/50">
          <Copy className="h-4 w-4" />
        </Button>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => handleSaveFavorite(`${c.hadithTitle}: ${language === 'de' ? hadith.text_de : hadith.text_en} — ${language === 'de' ? hadith.author_de : hadith.author_en}`, 'hadith')} 
          disabled={isSavingHadith}
          className="bg-background/50"
        >
          {isSavingHadith ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="w-full">
      <div className="flex flex-col items-center mb-8">
        <h2 className="text-3xl font-bold tracking-tight text-primary mb-2">{c.title}</h2>
        <p className="text-muted-foreground">{c.description}</p>
      </div>

      {isMobile ? (
        <Carousel className="w-full max-w-sm mx-auto">
          <CarouselContent>
            {verse && (
              <CarouselItem>
                <VerseContent />
              </CarouselItem>
            )}
            {hadith && (
              <CarouselItem>
                <HadithContent />
              </CarouselItem>
            )}
          </CarouselContent>
          <div className="flex justify-center gap-4 mt-4">
            <CarouselPrevious className="static translate-y-0" />
            <CarouselNext className="static translate-y-0" />
          </div>
        </Carousel>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <VerseContent />
          <HadithContent />
        </div>
      )}
    </div>
  );
}
