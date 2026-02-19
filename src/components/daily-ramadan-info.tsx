
"use client"

import { useEffect, useState } from "react";
import { getTodaysContent, DailyContentItem } from "@/lib/daily-content";
import { Card, CardContent, CardHeader } from "./ui/card";
import { useLanguage } from "./language-provider";
import { Loader2, MoonStar, BookOpen, Quote, Sparkles } from "lucide-react";
import { Badge } from "./ui/badge";
import { ramadan30Days } from "@/lib/ramadan-data";

const content = {
  de: {
    title: "Ramadan Info des Tages",
    description: "Tägliche Inspiration für den gesegneten Monat.",
    verseTitle: "Koranvers",
    hadithTitle: "Hadith",
    loading: "Lade Ramadan-Infos...",
    noContent: "Derzeit keine Ramadan-Infos verfügbar.",
    surah: "Sure"
  },
  en: {
    title: "Ramadan Daily Info",
    description: "Daily inspiration for the blessed month.",
    verseTitle: "Quran Verse",
    hadithTitle: "Hadith",
    loading: "Loading Ramadan info...",
    noContent: "No Ramadan info available today.",
    surah: "Surah"
  }
};

export function DailyRamadanInfo() {
  const { language } = useLanguage();
  const c = content[language];
  
  const [verse, setVerse] = useState<DailyContentItem | null>(null);
  const [hadith, setHadith] = useState<DailyContentItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // 1. Try to fetch from Firestore (Admin overrides)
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

        // 2. Fallback to static data if Firestore is empty
        if (!todayVerse || !todayHadith) {
          const now = new Date();
          // Use day of year to get a consistent daily index between 0 and 29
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
              publishDate: {} as any, // Not used in display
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

  return (
    <div className="w-full">
      <div className="flex flex-col items-center mb-8">
        <div className="flex items-center gap-2 text-primary mb-2">
          <MoonStar className="h-6 w-6" />
          <h2 className="text-3xl font-bold tracking-tight">{c.title}</h2>
        </div>
        <p className="text-muted-foreground">{c.description}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {verse && (
          <Card className="border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="outline" className="bg-primary text-primary-foreground border-none">
                  <BookOpen className="mr-1 h-3 w-3" />
                  {c.verseTitle}
                </Badge>
                <Sparkles className="h-4 w-4 text-primary opacity-50" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-2xl font-quranic text-right leading-relaxed">{verse.arabic}</p>
              <p className="text-lg leading-relaxed italic">&quot;{language === 'de' ? verse.text_de : verse.text_en}&quot;</p>
              <p className="text-sm text-muted-foreground font-medium">
                {c.surah} {language === 'de' ? verse.surah_de : verse.surah_en}, {verse.reference}
              </p>
            </CardContent>
          </Card>
        )}

        {hadith && (
          <Card className="border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <Badge variant="outline" className="bg-primary text-primary-foreground border-none">
                  <Quote className="mr-1 h-3 w-3" />
                  {c.hadithTitle}
                </Badge>
                <Sparkles className="h-4 w-4 text-primary opacity-50" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {hadith.arabic && <p className="text-2xl font-quranic text-right leading-relaxed">{hadith.arabic}</p>}
              <p className="text-lg leading-relaxed italic">&quot;{language === 'de' ? hadith.text_de : hadith.text_en}&quot;</p>
              <p className="text-sm text-muted-foreground font-medium">
                — {language === 'de' ? hadith.author_de : hadith.author_en} {hadith.reference && `[${hadith.reference}]`}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
