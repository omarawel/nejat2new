
"use client"

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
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
import { Surah, Ayah } from '@/app/quran/quran-page-client';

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

const QuranPageDisplay = ({ pageNumber, pageData }: { pageNumber: number, pageData: PageData | null }) => {
    if (!pageData) {
        return (
            <div className="w-full aspect-[7/10] p-6 flex flex-col justify-between border rounded-lg bg-card">
                <Skeleton className="h-8 w-1/3" />
                <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                </div>
                <Skeleton className="h-6 w-1/4 self-center" />
            </div>
        )
    }

    const firstValidAyah = pageData.ayahs.find(ayah => ayah.surah);
    const surahName = firstValidAyah?.surah?.englishName || '';
    const juzNumber = firstValidAyah?.juz || 0;

    return (
        <div className="w-full aspect-[7/10] p-6 flex flex-col border rounded-lg bg-background font-quranic">
            <header className="flex justify-between items-center text-sm text-muted-foreground mb-4">
                <span>{content.de.juz} {juzNumber}</span>
                <span>{content.de.surah} {surahName}</span>
            </header>
            <main className="flex-1 text-right text-2xl leading-loose tracking-wide">
                {pageData.ayahs.map((ayah) => (
                    <span key={ayah.number}>
                        {ayah.text}
                        <span className="text-primary text-lg mx-1">
                            ({ayah.numberInSurah})
                        </span>
                    </span>
                ))}
            </main>
            <footer className="text-center text-sm text-muted-foreground mt-4">
                {pageNumber}
            </footer>
        </div>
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
                    for (const ayah of surah.ayahs) {
                        if (!pages[ayah.page]) {
                            pages[ayah.page] = { ayahs: [] };
                        }
                         // Add surah info to each ayah for context
                        (ayah as any).surah = { name: surah.name, englishName: surah.englishName };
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
            
            const firstAyah = allPagesData[newPage]?.ayahs.find(a => (a as any).surah);
            const surahInfo = (firstAyah as any)?.surah;
            if(surahInfo){
                setLastRead('quran', { surah: surahInfo.number, surahName: surahInfo.englishName, page: newPage });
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
        <div className="container mx-auto px-4 py-8">
             <Button variant="ghost" onClick={() => router.push('/quran')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {c.backToQuran}
            </Button>

            <div className="flex flex-col items-center gap-4">
                <Carousel setApi={setApi} className="w-full max-w-xl">
                    <CarouselContent>
                        {Array.from({ length: TOTAL_PAGES }).map((_, index) => {
                             const pageNumber = index + 1;
                            return (
                                <CarouselItem key={index}>
                                    <QuranPageDisplay pageNumber={pageNumber} pageData={allPagesData[pageNumber]} />
                                </CarouselItem>
                            )
                        })}
                    </CarouselContent>
                    <CarouselPrevious className="left-[-0.5rem] sm:left-[-2.5rem]" />
                    <CarouselNext className="right-[-0.5rem] sm:right-[-2.5rem]" />
                </Carousel>
                <div className="text-center font-semibold">{c.page} {currentPage} / {TOTAL_PAGES}</div>
            </div>
        </div>
    );
}
