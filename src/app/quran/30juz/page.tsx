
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
import Image from 'next/image';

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

const QuranPage = ({ pageNumber }: { pageNumber: number }) => {
    const pageImageUrl = `https://verses.quran.com/images/mekka/${pageNumber}.png`;

    return (
        <div className="w-full aspect-[7/10] relative">
            <Image 
                src={pageImageUrl}
                alt={`Quran page ${pageNumber}`}
                fill
                priority={pageNumber <= 2} // Prioritize loading first couple of pages
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-contain"
            />
        </div>
    );
};

export default function ThirtyJuzQuranPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const searchParams = useSearchParams();

    const [api, setApi] = useState<CarouselApi>()
    const [currentPage, setCurrentPage] = useState(1);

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
            setLastRead('quran', { surah: 0, surahName: `Page ${newPage}`, page: newPage });
            const newUrl = `${window.location.pathname}?page=${newPage}`;
            window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
        };

        api.on("select", onSelect);

        return () => {
            api.off("select", onSelect);
        };
    }, [api, searchParams]);
    
    return (
        <div className="container mx-auto px-4 py-8">
             <Button variant="ghost" onClick={() => router.push('/quran')} className="mb-4">
                <ChevronLeft className="mr-2 h-4 w-4" />
                {c.backToQuran}
            </Button>

            <div className="flex flex-col items-center gap-4">
                 <p className="font-semibold">{c.page} {currentPage} / {TOTAL_PAGES}</p>
                <Carousel setApi={setApi} className="w-full max-w-xl">
                    <CarouselContent>
                        {Array.from({ length: TOTAL_PAGES }).map((_, index) => (
                            <CarouselItem key={index}>
                                <QuranPage pageNumber={index + 1} />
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
