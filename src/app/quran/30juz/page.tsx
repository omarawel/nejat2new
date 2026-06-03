
"use client"

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, BookOpen, Layers, Hash, Loader2 } from 'lucide-react';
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

const TOTAL_PAGES = 604;
const BISMILLAH_CLEAN = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

const content = {
    de: {
        title: "Digitaler Mushaf",
        page: "Seite",
        backToQuran: "Zurück zum Koran",
        surah: "Sure",
        juz: "Juz"
    },
    en: {
        title: "Digital Mushaf",
        page: "Page",
        backToQuran: "Back to Quran",
        surah: "Surah",
        juz: "Juz"
    }
}

// Ornate frame decoration for the Mushaf experience
const MushafFrame = () => (
  <div className="absolute inset-0 pointer-events-none z-0 opacity-20 dark:opacity-40">
    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
      <rect x="2" y="2" width="96" height="96" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-primary" />
      <path d="M0 0 L10 10 M100 0 L90 10 M0 100 L10 90 M100 100 L90 90" stroke="currentColor" strokeWidth="0.5" className="text-primary" />
      {/* Decorative patterns could go here */}
    </svg>
  </div>
);

const AyahDisplay = ({ ayah }: { ayah: Ayah }) => {
    let text = ayah.text;
    const isFirstAyah = ayah.numberInSurah === 1;
    const isNotFatiha = ayah.surah?.number !== 1 && ayah.surah?.number !== 9;

    let displayBismillah = false;
    if (isFirstAyah && isNotFatiha) {
        if (text.startsWith(BISMILLAH_CLEAN)) {
            text = text.replace(BISMILLAH_CLEAN, "").trim();
            displayBismillah = true;
        }
    }

    return (
        <div className="w-full relative">
            {displayBismillah && (
                <div className="relative py-8 mb-4 flex justify-center items-center">
                    <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"></div>
                    <div className="relative bg-background/50 px-6 py-2 border-x border-primary/20 rounded-full">
                         <p className="text-2xl md:text-3xl font-quranic text-primary opacity-90 text-center">
                            {BISMILLAH_CLEAN}
                        </p>
                    </div>
                </div>
            )}
            <div className="flex flex-row-reverse flex-wrap items-center justify-end gap-x-2 py-2 px-1 rounded-md group hover:bg-primary/5 transition-colors">
                <p className="text-right text-2xl md:text-3xl leading-[2.8] font-quranic tracking-wide text-foreground/90 select-none">
                    {text}
                    <span className="inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 border-2 border-primary/40 text-[10px] md:text-xs font-sans font-bold text-primary bg-primary/5 rounded-full mx-2 align-middle shadow-sm">
                        {ayah.numberInSurah}
                    </span>
                </p>
            </div>
        </div>
    );
};

const QuranPageDisplay = ({ pageNumber, pageData, c }: { pageNumber: number, pageData: PageData | null, c: any }) => {
    if (!pageData) {
        return (
             <Card className="h-full w-full max-w-2xl mx-auto flex flex-col shadow-lg border-primary/10">
                <div className="p-4 border-b-2 border-primary/10"><Skeleton className="h-7 w-1/2 mx-auto" /></div>
                <CardContent className="p-6 flex-1 overflow-y-auto">
                    <div className="space-y-6">
                        <Skeleton className="h-7 w-full" />
                        <Skeleton className="h-7 w-5/6 ml-auto" />
                        <Skeleton className="h-7 w-4/5 ml-auto" />
                        <Skeleton className="h-7 w-full" />
                    </div>
                </CardContent>
                 <div className="p-3 border-t-2 border-primary/10"><Skeleton className="h-5 w-24 mx-auto" /></div>
            </Card>
        )
    }

    const firstValidAyah = pageData.ayahs.find(ayah => ayah.surah);
    const surahName = firstValidAyah?.surah?.englishName || '';
    const juzNumber = firstValidAyah?.juz || 0;

    return (
        <div className="w-full h-full flex justify-center items-center p-2 sm:p-4">
            <Card className="h-full w-full max-w-2xl mx-auto flex flex-col shadow-2xl border-2 border-primary/10 bg-paper-texture dark:bg-gray-900/90 overflow-hidden relative">
                <MushafFrame />
                
                <header className="w-full flex justify-between items-center py-4 px-6 border-b-2 border-primary/10 backdrop-blur-md bg-background/20 z-10 relative">
                    <div className="flex items-center gap-2">
                        <div className="p-1.5 bg-primary/10 rounded-md">
                            <Layers className="h-4 w-4 text-primary" />
                        </div>
                        <span className="text-sm font-bold text-muted-foreground">{c.juz} {juzNumber}</span>
                    </div>
                    
                    <h2 className="text-xl md:text-2xl font-bold font-quranic text-primary drop-shadow-md tracking-widest">{surahName}</h2>
                    
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-muted-foreground">{pageNumber}</span>
                        <div className="p-1.5 bg-primary/10 rounded-md">
                            <Hash className="h-4 w-4 text-primary" />
                        </div>
                    </div>
                </header>

                <CardContent className="flex-1 overflow-y-auto p-4 sm:p-8 z-10 custom-scrollbar scroll-smooth">
                    <div className="flex flex-col gap-y-4">
                        {pageData.ayahs.map((ayah) => (
                            <AyahDisplay key={ayah.number} ayah={ayah} />
                        ))}
                    </div>
                </CardContent>

                <footer className="w-full py-4 text-center border-t-2 border-primary/10 backdrop-blur-md bg-background/20 z-10">
                    <div className="flex justify-center items-center gap-4">
                        <div className="h-px w-12 bg-primary/30"></div>
                        <span className="text-sm font-bold text-primary tracking-[0.3em] uppercase opacity-70">
                            {c.page} {pageNumber}
                        </span>
                        <div className="h-px w-12 bg-primary/30"></div>
                    </div>
                </footer>
            </Card>
        </div>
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
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAllPages = async () => {
            setIsLoading(true);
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
                setIsLoading(false);
            }
        };
        fetchAllPages();
    }, []);

    useEffect(() => {
        if (!api || isLoading) return;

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
            if (firstAyah) {
                setLastRead('quran', { page: newPage, surah: firstAyah.surah.number, surahName: firstAyah.surah.englishName });
            }

            const newUrl = `${window.location.pathname}?page=${newPage}`;
            window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        };

        api.on("select", onSelect);

        return () => {
            api.off("select", onSelect);
        };
    }, [api, searchParams, allPagesData, isLoading]);
    
    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black py-4 md:py-8">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center mb-8">
                    <Button variant="ghost" size="sm" onClick={() => router.push('/quran')} className="hover:bg-primary/10 text-primary">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToQuran}
                    </Button>
                    <div className="flex items-center gap-3 text-primary">
                        <div className="p-2 bg-primary/10 rounded-full">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight">{c.title}</h1>
                    </div>
                    <div className="w-24 hidden md:block"></div>
                </div>

                <div className="relative h-[80vh] w-full">
                    <Carousel setApi={setApi} className="w-full h-full">
                        <CarouselContent className="h-full">
                            {isLoading ? (
                                <CarouselItem className="h-full">
                                    <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                        <p className="text-muted-foreground animate-pulse">Pre-rendering Mushaf...</p>
                                    </div>
                                </CarouselItem>
                            ) : (
                                Array.from({ length: TOTAL_PAGES }).map((_, index) => {
                                    const pageNumber = index + 1;
                                    return (
                                        <CarouselItem key={index} className="h-full">
                                            <QuranPageDisplay pageNumber={pageNumber} pageData={allPagesData[pageNumber]} c={c} />
                                        </CarouselItem>
                                    )
                                })
                            )}
                        </CarouselContent>
                        <div className="absolute inset-y-0 left-[-2rem] flex items-center">
                            <CarouselPrevious className="h-12 w-12 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all hidden lg:flex" />
                        </div>
                        <div className="absolute inset-y-0 right-[-2rem] flex items-center">
                            <CarouselNext className="h-12 w-12 border-primary/20 text-primary hover:bg-primary hover:text-white transition-all hidden lg:flex" />
                        </div>
                    </Carousel>
                </div>
            </div>
        </div>
    );
}
