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
        <div className="w-full">
            {displayBismillah && (
                <div className="py-4 text-center text-xl font-quranic text-primary opacity-90 tracking-widest">
                    {BISMILLAH_CLEAN}
                </div>
            )}
            <div className="flex flex-row-reverse items-center gap-x-3 py-1 px-2 rounded-md group hover:bg-primary/5">
                 <p className="flex-1 text-right text-xl md:text-2xl leading-[2.4] font-quranic tracking-wide">
                    {text}
                </p>
                <span className="flex items-center justify-center w-8 h-8 md:w-9 md:h-9 border-2 border-primary/20 text-xs font-sans font-bold text-primary bg-background/50 rounded-full transition-transform group-hover:scale-110 shrink-0">
                    {ayah.numberInSurah}
                </span>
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
        <div className="w-full h-full flex justify-center items-center">
            <Card className="h-full w-full max-w-2xl mx-auto flex flex-col shadow-xl border-2 border-primary/10 bg-paper-texture dark:bg-gray-900/80 overflow-hidden">
                <header className="w-full flex justify-between items-center py-3 px-4 border-b-2 border-primary/10 backdrop-blur-sm bg-background/30 z-10">
                    <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1.5 text-sm">
                        <Layers className="h-4 w-4" /> Juz {juzNumber}
                    </Badge>
                    <h2 className="text-lg md:text-xl font-bold font-quranic text-primary drop-shadow-sm">{surahName}</h2>
                    <Badge variant="outline" className="flex items-center gap-1.5 px-3 py-1.5 text-sm border-primary/30 text-primary bg-primary/5">
                        <Hash className="h-4 w-4" /> {pageNumber}
                    </Badge>
                </header>

                <CardContent className="flex-1 overflow-y-auto p-2 sm:p-4">
                    {pageData.ayahs.map((ayah) => (
                        <AyahDisplay key={ayah.number} ayah={ayah} />
                    ))}
                </CardContent>

                <footer className="w-full py-2 text-center text-base font-mono border-t-2 border-primary/10 tracking-widest backdrop-blur-sm bg-background/30 z-10">
                    <span className="text-base font-bold text-primary">{c.page} {pageNumber} / {TOTAL_PAGES}</span>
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
        <div className="min-h-screen bg-gray-100 dark:bg-gray-950 py-6">
            <div className="container mx-auto px-2">
                <div className="flex justify-between items-center mb-6 px-2">
                    <Button variant="outline" size="sm" onClick={() => router.push('/quran')}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToQuran}
                    </Button>
                    <div className="flex items-center gap-2 text-primary">
                        <BookOpen className="h-6 w-6" />
                        <h1 className="text-xl font-bold tracking-tight">{c.title}</h1>
                    </div>
                </div>

                <div className="h-[75vh]">
                    <Carousel setApi={setApi} className="w-full h-full">
                        <CarouselContent className="-ml-1 h-full">
                            {isLoading ? (
                                <CarouselItem className="pl-1 h-full">
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Loader2 className="h-12 w-12 animate-spin text-primary" />
                                    </div>
                                </CarouselItem>
                            ) : (
                                Array.from({ length: TOTAL_PAGES }).map((_, index) => {
                                    const pageNumber = index + 1;
                                    return (
                                        <CarouselItem key={index} className="pl-1 h-full">
                                            <QuranPageDisplay pageNumber={pageNumber} pageData={allPagesData[pageNumber]} c={c} />
                                        </CarouselItem>
                                    )
                                })
                            )}
                        </CarouselContent>
                        <CarouselPrevious className="h-10 w-10 left-[-0.5rem] md:left-[-1rem] hidden md:flex" />
                        <CarouselNext className="h-10 w-10 right-[-0.5rem] md:right-[-1rem] hidden md:flex" />
                    </Carousel>
                </div>
            </div>
        </div>
    );
}