
"use client"

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, ChevronLeft, Loader2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { setLastRead } from '@/lib/progress';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

const TOTAL_PAGES = 604;

const content = {
    de: {
        title: "30 Juz Koran",
        description: "Lese den Koran Seite für Seite wie ein physisches Buch (Mushaf).",
        page: "Seite",
        backToQuran: "Zurück zum Koran",
        goToPage: "Gehe zu",
        loading: "Seite wird geladen...",
        error: "Fehler beim Laden der Seite.",
        surah: "Sure"
    },
    en: {
        title: "30 Juz Quran",
        description: "Read the Quran page by page, like a physical book (Mushaf).",
        page: "Page",
        backToQuran: "Back to Quran",
        goToPage: "Go to",
        loading: "Loading page...",
        error: "Error loading page.",
        surah: "Surah"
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
}

interface PageData {
    number: number;
    ayahs: Ayah[];
}

const QuranPage = ({ pageData, isLoading, error, pageNumber, c }: { pageData: PageData | null, isLoading: boolean, error: boolean, pageNumber: number, c: typeof content.de }) => {
    if (isLoading) {
        return <Skeleton className="w-full h-full aspect-[7/10] bg-muted" />;
    }
    if (error || !pageData) {
        return <div className="w-full h-full aspect-[7/10] flex items-center justify-center bg-destructive/10 text-destructive">{c.error}</div>;
    }

    const surahChanges = pageData.ayahs.reduce((acc, ayah, index) => {
        if (index === 0 || ayah.surah.number !== pageData.ayahs[index - 1]?.surah.number) {
            acc.push({ index, surahName: ayah.surah.name });
        }
        return acc;
    }, [] as { index: number, surahName: string }[]);

    return (
        <div className="w-full h-full aspect-[7/10] p-4 md:p-6 bg-paper-texture border border-amber-200/50 dark:border-amber-800/50 shadow-inner flex flex-col font-quranic text-right">
            <div className="flex-grow space-y-2 text-xl md:text-2xl lg:text-3xl leading-loose">
                {pageData.ayahs.map((ayah, index) => {
                    const surahHeader = surahChanges.find(s => s.index === index);
                    const isFirstAyahOfSurah = ayah.numberInSurah === 1;

                    return (
                        <span key={ayah.number}>
                            {surahHeader && !isFirstAyahOfSurah && (
                                <span className="block text-center text-lg md:text-xl my-4 p-2 bg-amber-200/50 dark:bg-amber-800/50 rounded-md">
                                    {c.surah} {surahHeader.surahName}
                                </span>
                            )}
                            {isFirstAyahOfSurah && (
                                <span className="block text-center text-xl md:text-2xl my-4 p-3 bg-amber-200/50 dark:bg-amber-800/50 rounded-md">
                                    {c.surah} {ayah.surah.name}
                                    {ayah.surah.number !== 1 && ayah.surah.number !== 9 && (
                                        <p className="text-2xl mt-2">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
                                    )}
                                </span>
                            )}
                            {ayah.text.replace('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', '')}
                            <span className="text-primary text-lg mx-1">{`\u06DD${ayah.numberInSurah}`}</span>
                        </span>
                    );
                })}
            </div>
            <div className="text-center text-sm text-muted-foreground mt-4">{pageNumber}</div>
        </div>
    );
};

export default function ThirtyJuzQuranPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const searchParams = useSearchParams();

    const [leftPage, setLeftPage] = useState(2);
    const [rightPage, setRightPage] = useState(1);
    
    const [leftPageData, setLeftPageData] = useState<PageData | null>(null);
    const [rightPageData, setRightPageData] = useState<PageData | null>(null);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);
    const [pageInput, setPageInput] = useState("1");

    const fetchPageData = useCallback(async (pageNumber: number) => {
        if (pageNumber < 1 || pageNumber > TOTAL_PAGES) return null;
        try {
            const res = await fetch(`https://api.alquran.cloud/v1/page/${pageNumber}/quran-uthmani`);
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            return data.data as PageData;
        } catch (e) {
            console.error(`Failed to fetch page ${pageNumber}`, e);
            setError(true);
            return null;
        }
    }, []);

    const loadPages = useCallback(async (rightPageNum: number) => {
        setIsLoading(true);
        setError(false);
        const leftPageNum = rightPageNum + 1;
        
        const [rightData, leftData] = await Promise.all([
            fetchPageData(rightPageNum),
            fetchPageData(leftPageNum > TOTAL_PAGES ? -1 : leftPageNum) // -1 to prevent fetching invalid page
        ]);
        
        setRightPageData(rightData);
        setLeftPageData(leftData);
        setRightPage(rightPageNum);
        setLeftPage(leftPageNum);
        setPageInput(rightPageNum.toString());

        setIsLoading(false);
    }, [fetchPageData]);


    useEffect(() => {
        const pageFromQuery = searchParams.get('page');
        let pageNumber = parseInt(pageFromQuery || '1', 10);
        if (isNaN(pageNumber) || pageNumber < 1 || pageNumber > TOTAL_PAGES) {
            pageNumber = 1;
        }
        // Ensure right page is always odd
        if (pageNumber % 2 === 0) {
            pageNumber--;
        }
        loadPages(pageNumber);
    }, [searchParams, loadPages]);

    useEffect(() => {
        setLastRead('quran', { surah: 0, surahName: `Page ${rightPage}` });
    }, [rightPage]);
    
    const goToPage = (page: number) => {
        let targetPage = page;
        if (targetPage < 1) targetPage = 1;
        if (targetPage > TOTAL_PAGES) targetPage = TOTAL_PAGES;

        // If even, go to the page before to start on the right side of the book
        if (targetPage % 2 === 0) {
            targetPage--;
        }
        router.push(`/quran/30juz?page=${targetPage}`);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageInput(e.target.value);
    }
    
    const handlePageSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const pageNum = parseInt(pageInput, 10);
        if (!isNaN(pageNum)) {
            goToPage(pageNum);
        }
    }
    
    return (
        <div className="container mx-auto px-4 py-8">
             <Button variant="ghost" onClick={() => router.push('/quran')} className="mb-4">
                <ChevronLeft className="mr-2 h-4 w-4" />
                {c.backToQuran}
            </Button>
            <header className="text-center mb-8">
                <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
                <p className="text-muted-foreground mt-2 text-lg">{c.description}</p>
            </header>

            <div className="flex flex-col items-center gap-4">
                <div className="w-full max-w-5xl flex justify-center">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-4 w-full">
                        {/* Right Page (on the left for LTR layout) */}
                        <QuranPage pageData={rightPageData} isLoading={isLoading} error={error} pageNumber={rightPage} c={c} />
                        {/* Left Page (on the right for LTR layout) */}
                        <QuranPage pageData={leftPageData} isLoading={isLoading} error={error} pageNumber={leftPage} c={c} />
                    </div>
                </div>

                <div className="flex w-full max-w-xl items-center justify-between mt-4">
                     <Button onClick={() => goToPage(rightPage - 2)} disabled={rightPage <= 1 || isLoading}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Previous
                    </Button>
                    <form onSubmit={handlePageSubmit} className="flex items-center gap-2">
                        <Input 
                            type="number" 
                            value={pageInput}
                            onChange={handleInputChange}
                            className="w-24 text-center"
                            min="1"
                            max={TOTAL_PAGES}
                        />
                         <Button type="submit" size="sm">{c.goToPage}</Button>
                    </form>
                    <Button onClick={() => goToPage(rightPage + 2)} disabled={rightPage >= TOTAL_PAGES -1 || isLoading}>
                        Next
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}

    