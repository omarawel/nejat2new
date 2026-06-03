"use client"

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Layers, Hash } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { useRouter, useSearchParams } from 'next/navigation';
import { setLastRead } from '@/lib/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"
import { Ayah } from '@/app/quran/quran-page-client';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const TOTAL_PAGES = 604;
const BISMILLAH = "بِسْم.ِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
const BISMILLAH_CLEAN = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

const content = {
    de: {
        title: "30 Juz Koran",
        description: "Lese den Koran Seite für Seite wie ein physisches Buch (Mushaf).",
        page: "Seite",
        backToQuran: "Zurück zum Koran",
        loading: "Seiten werden geladen...",
        error: "Fehler beim Laden der Seite.",
        surah: "Sure",
        juz: "Juz"
    },
    en: {
        title: "30 Juz Quran",
        description: "Read the Quran page by page, like a physical book (Mushaf).",
        page: "Page",
        backToQuran: "Back to Quran",
        loading: "Loading pages...",
        error: "Error loading page.",
        surah: "Surah",
        juz: "Juz"
    }
}

const AyahDisplay = ({ ayah }: { ayah: Ayah }) => {
    let text = ayah.text;
    const isFirstAyah = ayah.numberInSurah === 1;
    const isNotFatiha = ayah.surah?.number !== 1;
    
    // Check for Bismillah at the start of a surah
    let displayBismillah = false;
    if (isFirstAyah && isNotFatiha) {
        if (text.startsWith(BISMILLAH_CLEAN)) {
            text = text.replace(BISMILLAH_CLEAN, "").trim();
            displayBismillah = true;
        } else if (text.startsWith(BISMILLAH)) {
            text = text.replace(BISMILLAH, "").trim();
            displayBismillah = true;
        }
    }

    return (
        <div className="w-full">
            {displayBismillah && (
                <div className="py-10 text-center text-4xl font-quranic text-primary border-b border-primary/10 mb-10 opacity-90 tracking-widest">
                    {BISMILLAH_CLEAN}
                </div>
            )}
            <div className="relative group p-6 rounded-2xl hover:bg-primary/5 transition-all duration-300">
                <div className="flex flex-col gap-4">
                    <p className="text-right text-4xl leading-[2.2] font-quranic tracking-wide">
                        {text}
                        <span className="inline-flex items-center justify-center w-12 h-12 ml-4 rounded-full border-2 border-primary/30 text-sm font-sans font-bold text-primary bg-background shadow-sm group-hover:scale-110 transition-transform">
                            {ayah.numberInSurah}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
};

const QuranPageDisplay = ({ pageNumber, pageData }: { pageNumber: number, pageData: PageData | null }) => {
    if (!pageData) {
        return (
            <div className="w-full aspect-[7/10] p-6 flex flex-col justify-between border rounded-3xl bg-card shadow-lg animate-pulse">
                <div className="flex justify-between items-center mb-6">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-10 w-48" />
                </div>
                <div className="space-y-8 flex-1 mt-12 px-4">
                    <Skeleton className="h-8 w-full ml-auto" />
                    <Skeleton className="h-8 w-5/6 ml-auto" />
                    <Skeleton className="h-8 w-4/5 ml-auto" />
                    <Skeleton className="h-8 w-full ml-auto" />
                </div>
                <Skeleton className="h-8 w-16 self-center mt-6" />
            </div>
        )
    }

    const firstValidAyah = pageData.ayahs.find(ayah => ayah.surah);
    const surahName = firstValidAyah?.surah?.englishName || '';
    const juzNumber = firstValidAyah?.juz || 0;

    return (
        <Card className="w-full min-h-[75vh] border-none shadow-2xl bg-paper-texture dark:bg-none relative overflow-hidden rounded-3xl">
            <div className="absolute inset-0 opacity-15 pointer-events-none bg-gradient-to-b from-primary/10 via-transparent to-primary/10"></div>
            
            <header className="relative z-10 flex justify-between items-center p-6 border-b bg-background/60 backdrop-blur-md">
                <Badge variant="secondary" className="flex items-center gap-1.5 px-4 py-1.5 text-sm">
                    <Layers className="h-4 w-4" /> Juz {juzNumber}
                </Badge>
                <h2 className="text-2xl font-bold font-quranic text-primary drop-shadow-sm">{surahName}</h2>
                <Badge variant="outline" className="flex items-center gap-1.5 px-4 py-1.5 text-sm border-primary/30 text-primary bg-primary/5">
                    <Hash className="h-4 w-4" /> {pageNumber}
                </Badge>
            </header>

            <CardContent className="relative z-10 p-8 sm:p-14 flex flex-col gap-10">
                {pageData.ayahs.map((ayah) => (
                    <AyahDisplay key={ayah.number} ayah={ayah} />
                ))}
            </CardContent>

            <footer className="relative z-10 p-6 text-center text-sm font-mono text-muted-foreground border-t bg-background/60 backdrop-blur-sm mt-auto tracking-widest">
                — {pageNumber} —
            </footer>
        </Card>
    );
};

interface PageData {
    ayahs: Ayah[];
}

export default function ThirtyJuzQuranPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const searchParams = useSearchParams();

    const [api, setApi] = useState<CarouselApi>();
    const [currentPage, setCurrentPage] = useState(1);
    const [allPagesData, setAllPagesData] = useState<Record<number, PageData>>({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllPages = async () => {
            try {
                const res = await fetch('https://api.alquran.cloud/v1/quran/quran-uthmani');
                const data = await res.json();
                const pages: Record<number, PageData> = {};
                for (const surah of data.data.surahs) {
                    for (const ayah of surah.ayahs as Ayah[]) {
                        if (!pages[ayah.page]) {
                            pages[ayah.page] = { ayahs: [] };
                        }
                        ayah.surah = { name: surah.name, englishName: surah.englishName, number: surah.number };
                        pages[ayah.page].ayahs.push(ayah);
                    }
                }
                setAllPagesData(pages);
            } catch (error) {
                console.error("Failed to fetch Quran data:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAllPages();
    }, []);

    useEffect(() => {
        if (!api) return;

        const pageFromQuery = searchParams.get('page');
        let pageNumber = parseInt(pageFromQuery || '1', 10);
        if (isNaN(pageNumber) || pageNumber < 1 || pageNumber > TOTAL_PAGES) {
            pageNumber = 1;
        }
        
        api.scrollTo(pageNumber - 1, true);
        setCurrentPage(pageNumber);

        const onSelect = () => {
            const newPage = api.selectedScrollSnap() + 1;
            setCurrentPage(newPage);
            
            const firstAyah = allPagesData[newPage]?.ayahs.find(a => a.surah);
            const surahInfo = firstAyah?.surah;
            if(surahInfo){
                setLastRead('quran', { surah: surahInfo.number, surahName: surahInfo.englishName });
            }

            const newUrl = `${window.location.pathname}?page=${newPage}`;
            window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        };

        api.on("select", onSelect);

        return () => {
            api.off("select", onSelect);
        };
    }, [api, searchParams, allPagesData]);
    
    return (
        <div className="container mx-auto px-4 py-12 max-w-5xl">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-12 gap-6">
                <Button variant="ghost" onClick={() => router.push('/quran')} className="hover:bg-primary/10 hover:text-primary transition-all rounded-full px-6">
                    <ArrowLeft className="mr-2 h-5 w-5" />
                    {c.backToQuran}
                </Button>
                <div className="flex items-center gap-3 bg-primary/5 px-8 py-3 rounded-full border border-primary/20">
                    <BookOpen className="text-primary h-7 w-7" />
                    <h1 className="text-3xl font-extrabold tracking-tight text-primary">{c.title}</h1>
                </div>
                <div className="w-[140px] hidden sm:block"></div> 
            </div>

            <div className="flex flex-col items-center gap-10">
                <Carousel setApi={setApi} className="w-full max-w-3xl">
                    <CarouselContent className="-ml-0">
                        {Array.from({ length: TOTAL_PAGES }).map((_, index) => {
                             const pageNumber = index + 1;
                            return (
                                <CarouselItem key={index} className="pl-0">
                                    <QuranPageDisplay pageNumber={pageNumber} pageData={allPagesData[pageNumber]} />
                                </CarouselItem>
                            )
                        })}
                    </CarouselContent>
                    <div className="hidden lg:block">
                        <CarouselPrevious className="left-[-5rem] h-14 w-14 border-primary/20 text-primary hover:bg-primary hover:text-white shadow-xl transition-all" />
                        <CarouselNext className="right-[-5rem] h-14 w-14 border-primary/20 text-primary hover:bg-primary hover:text-white shadow-xl transition-all" />
                    </div>
                </Carousel>
                
                <Card className="p-5 bg-background/80 backdrop-blur-md border-primary/10 shadow-2xl rounded-full px-12 flex items-center gap-4">
                    <span className="text-xl font-black text-primary">{c.page} {currentPage}</span>
                    <span className="text-muted-foreground font-light text-2xl">/</span>
                    <span className="text-muted-foreground font-semibold">{TOTAL_PAGES}</span>
                </Card>
            </div>
        </div>
    );
}
