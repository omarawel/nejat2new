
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

interface Ayah {
    number: number;
    text: string;
    surah: {
        number: number;
        name: string;
        englishName: string;
    };
    numberInSurah: number;
    juz: number;
}

interface PageData {
    number: number;
    ayahs: Ayah[];
}

const QuranPage = ({ pageData, isLoading, error, c }: { pageData: PageData | null, isLoading: boolean, error: boolean, c: typeof content.de }) => {
    if (isLoading) {
        return <Skeleton className="w-full h-full aspect-[7/10] bg-muted" />;
    }
    if (error || !pageData) {
        return <div className="w-full h-full aspect-[7/10] flex items-center justify-center bg-destructive/10 text-destructive">{c.error}</div>;
    }

    const firstAyah = pageData.ayahs[0];
    const surahName = firstAyah.surah.name;
    const juzNumber = firstAyah.juz;

    return (
        <div className="w-full h-full aspect-[7/10] p-4 md:p-6 bg-paper-texture border border-amber-200/50 dark:border-amber-800/50 shadow-inner flex flex-col font-quranic text-right relative">
            <div className="flex justify-between items-center mb-4 text-sm font-sans text-muted-foreground">
                <span>{`${c.surah} ${surahName}`}</span>
                <span>{`${c.juz} ${juzNumber}`}</span>
            </div>
            <div className="flex-grow space-y-2 text-xl md:text-2xl lg:text-3xl leading-loose">
                {pageData.ayahs.map((ayah) => {
                     const isFirstAyahOfSurah = ayah.numberInSurah === 1 && ayah.surah.number !== 1 && ayah.surah.number !== 9;
                    return (
                        <span key={ayah.number}>
                             {isFirstAyahOfSurah && (
                                <span className="block text-center text-xl md:text-2xl my-4 p-2 bg-amber-200/50 dark:bg-amber-800/50 rounded-md font-sans">
                                    بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                                </span>
                            )}
                            {ayah.text.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', '')}
                            <span className="text-primary text-lg mx-1">{`\u06DD${ayah.numberInSurah}`}</span>
                        </span>
                    );
                })}
            </div>
            <div className="text-center text-sm text-muted-foreground mt-4 font-sans">{pageData.number}</div>
        </div>
    );
};

export default function ThirtyJuzQuranPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const searchParams = useSearchParams();

    const [api, setApi] = useState<CarouselApi>()
    const [allPagesData, setAllPagesData] = useState< (PageData | null)[] >(Array(TOTAL_PAGES).fill(null));
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchAllPages = async () => {
            setIsLoading(true);
            setError(false);
            try {
                const res = await fetch(`https://api.alquran.cloud/v1/quran/quran-uthmani`);
                if (!res.ok) throw new Error("Failed to fetch Quran data");
                const data = await res.json();
                const pages: (PageData | null)[] = Array(TOTAL_PAGES).fill(null);

                data.data.surahs.forEach((surah: any) => {
                    surah.ayahs.forEach((ayah: any) => {
                        const pageIndex = ayah.page - 1;
                        if (!pages[pageIndex]) {
                            pages[pageIndex] = { number: ayah.page, ayahs: [] };
                        }
                        pages[pageIndex]?.ayahs.push(ayah);
                    });
                });

                setAllPagesData(pages);
            } catch (e) {
                console.error("Failed to fetch all pages", e);
                setError(true);
            } finally {
                setIsLoading(false);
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

        api.on("select", () => {
            const currentPage = api.selectedScrollSnap() + 1;
            setLastRead('quran', { surah: 0, surahName: `Page ${currentPage}` });
            const newUrl = `${window.location.pathname}?page=${currentPage}`;
            window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        });
    }, [api, searchParams]);

    if (isLoading) {
        return (
             <div className="container mx-auto px-4 py-8 flex flex-col items-center">
                 <header className="text-center mb-8">
                    <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                    <p className="text-muted-foreground mt-2 text-lg">{c.description}</p>
                </header>
                <div className="w-full max-w-xl">
                    <Skeleton className="w-full aspect-[7/10]" />
                </div>
            </div>
        )
    }
    
    return (
        <div className="container mx-auto px-4 py-8">
             <Button variant="ghost" onClick={() => router.push('/quran')} className="mb-4">
                <ChevronLeft className="mr-2 h-4 w-4" />
                {c.backToQuran}
            </Button>

            <div className="flex flex-col items-center gap-4">
                <Carousel setApi={setApi} className="w-full max-w-xl">
                    <CarouselContent>
                        {allPagesData.map((pageData, index) => (
                            <CarouselItem key={index}>
                                <QuranPage pageData={pageData} isLoading={isLoading} error={error} c={c} />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                    <CarouselPrevious className="left-[-1rem] sm:left-[-2rem]" />
                    <CarouselNext className="right-[-1rem] sm:right-[-2rem]" />
                </Carousel>
            </div>
        </div>
    );
}
