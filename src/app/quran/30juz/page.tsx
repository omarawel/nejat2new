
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

interface PageData {
    ayahs: Ayah[];
}

const BISMILLAH = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

const AyahDisplay = ({ ayah }: { ayah: Ayah }) => {
    let text = ayah.text;
    const isFirstAyah = ayah.numberInSurah === 1;
    const isNotFatiha = ayah.surah?.number !== 1;
    const startsWithBismillah = text.startsWith(BISMILLAH);

    let displayBismillah = false;
    if (isFirstAyah && isNotFatiha && startsWithBismillah) {
        text = text.replace(BISMILLAH, "").trim();
        displayBismillah = true;
    }

    return (
        <div className="w-full">
            {displayBismillah && (
                <div className="py-8 text-center text-3xl font-quranic text-primary border-b border-primary/10 mb-8 opacity-90">
                    {BISMILLAH}
                </div>
            )}
            <div className="relative group p-4 rounded-xl hover:bg-primary/5 transition-all duration-300">
                <div className="flex flex-col gap-2">
                    <p className="text-right text-3xl leading-[2] font-quranic tracking-wide">
                        {text}
                        <span className="inline-flex items-center justify-center w-10 h-10 ml-3 rounded-full border-2 border-primary/20 text-sm font-sans font-bold text-primary bg-background shadow-sm">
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
            <div className="w-full aspect-[7/10] p-6 flex flex-col justify-between border rounded-2xl bg-card shadow-lg">
                <div className="flex justify-between items-center mb-6">
                    <Skeleton className="h-6 w-20" />
                    <Skeleton className="h-8 w-40" />
                </div>
                <div className="space-y-6 flex-1 mt-12">
                    <Skeleton className="h-6 w-full ml-auto" />
                    <Skeleton className="h-6 w-5/6 ml-auto" />
                    <Skeleton className="h-6 w-4/5 ml-auto" />
                    <Skeleton className="h-6 w-full ml-auto" />
                </div>
                <Skeleton className="h-6 w-12 self-center mt-6" />
            </div>
        )
    }

    const firstValidAyah = pageData.ayahs.find(ayah => ayah.surah);
    const surahName = firstValidAyah?.surah?.englishName || '';
    const juzNumber = firstValidAyah?.juz || 0;

    return (
        <Card className="w-full min-h-[70vh] border-none shadow-2xl bg-paper-texture dark:bg-none relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 pointer-events-none bg-gradient-to-b from-primary/5 via-transparent to-primary/5"></div>
            
            <header className="relative z-10 flex justify-between items-center p-4 border-b bg-background/50 backdrop-blur-sm">
                <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
                    <Layers className="h-3 w-3" /> Juz {juzNumber}
                </Badge>
                <h2 className="text-xl font-bold font-quranic text-primary">{surahName}</h2>
                <Badge variant="outline" className="flex items-center gap-1 px-3 py-1 border-primary/20 text-primary">
                    <Hash className="h-3 w-3" /> Page {pageNumber}
                </Badge>
            </header>

            <CardContent className="relative z-10 p-6 sm:p-10 flex flex-col gap-6">
                {pageData.ayahs.map((ayah) => (
                    <AyahDisplay key={ayah.number} ayah={ayah} />
                ))}
            </CardContent>

            <footer className="relative z-10 p-4 text-center text-sm font-mono text-muted-foreground border-t bg-background/50 mt-auto">
                {pageNumber}
            </footer>
        </Card>
    );
};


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
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <div className="flex justify-between items-center mb-8">
                <Button variant="ghost" onClick={() => router.push('/quran')} className="hover:bg-primary/10 hover:text-primary transition-colors">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.backToQuran}
                </Button>
                <div className="flex items-center gap-2">
                    <BookOpen className="text-primary h-6 w-6" />
                    <h1 className="text-2xl font-bold tracking-tight">{c.title}</h1>
                </div>
            </div>

            <div className="flex flex-col items-center gap-8">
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
                    <div className="hidden md:block">
                        <CarouselPrevious className="left-[-4rem] h-12 w-12 border-primary/20 text-primary hover:bg-primary hover:text-white" />
                        <CarouselNext className="right-[-4rem] h-12 w-12 border-primary/20 text-primary hover:bg-primary hover:text-white" />
                    </div>
                </Carousel>
                
                <Card className="p-4 bg-muted/30 border-none shadow-sm rounded-full px-8">
                    <span className="text-lg font-bold text-primary">{c.page} {currentPage}</span>
                    <span className="text-muted-foreground mx-2">/</span>
                    <span className="text-muted-foreground">{TOTAL_PAGES}</span>
                </Card>
            </div>
        </div>
    );
}
