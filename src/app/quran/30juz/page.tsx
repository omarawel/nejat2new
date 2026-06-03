
"use client"

import { useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight, Hash, Loader2, Maximize2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { useRouter, useSearchParams } from 'next/navigation';
import { setLastRead } from '@/lib/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Image from 'next/image';

const TOTAL_PAGES = 604;

const content = {
    de: {
        title: "Digitaler Mushaf",
        page: "Seite",
        backToQuran: "Zurück zum Koran",
        goToPage: "Gehe zu Seite",
        loading: "Lade Mushaf-Seite..."
    },
    en: {
        title: "Digital Mushaf",
        page: "Page",
        backToQuran: "Back to Quran",
        goToPage: "Go to page",
        loading: "Loading Mushaf page..."
    }
}

function MushafContent() {
    const { language } = useLanguage();
    const c = content[language as keyof typeof content] || content.en;
    const router = useRouter();
    const searchParams = useSearchParams();

    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [pageInput, setPageInput] = useState("1");

    useEffect(() => {
        const pageFromQuery = searchParams.get('page');
        let pageNumber = parseInt(pageFromQuery || '1', 10);
        if (isNaN(pageNumber) || pageNumber < 1 || pageNumber > TOTAL_PAGES) {
            pageNumber = 1;
        }
        setCurrentPage(pageNumber);
        setPageInput(pageNumber.toString());
        setLastRead('quran', { page: pageNumber, surah: 0, surahName: `Page ${pageNumber}` });
    }, [searchParams]);

    const navigateToPage = (newPage: number) => {
        if (newPage < 1 || newPage > TOTAL_PAGES) return;
        setIsLoading(true);
        router.push(`/quran/30juz?page=${newPage}`);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageInput(e.target.value);
    };

    const handleInputSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const num = parseInt(pageInput, 10);
        if (!isNaN(num)) {
            navigateToPage(num);
        }
    };

    const pageImageSource = `https://everyayah.com/data/quran_pages_mushaf/${currentPage.toString().padStart(3, '0')}.png`;

    return (
        <div className="min-h-screen bg-[#fdfaf1] dark:bg-black py-4 md:py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                {/* Header Navigation */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
                    <Button variant="ghost" size="sm" onClick={() => router.push('/quran')} className="hover:bg-primary/10 text-primary">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToQuran}
                    </Button>
                    
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold tracking-tight text-primary font-serif">{c.title}</h1>
                    </div>

                    <form onSubmit={handleInputSubmit} className="flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">{c.page}</span>
                        <Input 
                            value={pageInput} 
                            onChange={handleInputChange}
                            className="w-16 h-8 text-center bg-white dark:bg-gray-900 border-primary/20"
                        />
                        <span className="text-sm text-muted-foreground">/ {TOTAL_PAGES}</span>
                    </form>
                </div>

                {/* Main Mushaf View */}
                <div className="relative flex justify-center">
                    <Card className="w-full max-w-2xl bg-white border-2 border-primary/10 shadow-2xl overflow-hidden relative group">
                        <div className="absolute inset-0 pointer-events-none border-[12px] border-double border-primary/5 z-10"></div>
                        
                        <CardContent className="p-4 sm:p-8 flex justify-center items-center bg-[url('https://www.transparenttextures.com/patterns/old-paper.png')]">
                            <div className="relative w-full aspect-[7/10]">
                                {isLoading && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-white/80 dark:bg-black/80 z-20">
                                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                        <p className="text-sm font-medium animate-pulse">{c.loading}</p>
                                    </div>
                                )}
                                <img
                                    src={pageImageSource}
                                    alt={`Quran Page ${currentPage}`}
                                    className={cn(
                                        "w-full h-full object-contain transition-opacity duration-300 select-none",
                                        isLoading ? "opacity-0" : "opacity-100"
                                    )}
                                    onLoad={() => setIsLoading(false)}
                                    onError={() => setIsLoading(false)}
                                />
                            </div>
                        </CardContent>

                        {/* Page Footer */}
                        <div className="bg-primary/5 py-2 px-6 border-t border-primary/10 flex justify-between items-center text-[10px] font-bold text-primary/60 tracking-widest uppercase">
                            <span>Nejat Pro Mushaf</span>
                            <span>{c.page} {currentPage}</span>
                        </div>
                    </Card>

                    {/* Quick Navigation Overlays */}
                    <div className="absolute inset-y-0 left-0 flex items-center -translate-x-1/2 sm:-translate-x-full pr-4 z-20">
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="h-12 w-12 rounded-full shadow-lg border border-primary/20 hover:scale-110 transition-transform"
                            onClick={() => navigateToPage(currentPage + 1)}
                            disabled={currentPage >= TOTAL_PAGES}
                        >
                            <ChevronLeft className="h-6 w-6" />
                        </Button>
                    </div>
                    <div className="absolute inset-y-0 right-0 flex items-center translate-x-1/2 sm:translate-x-full pl-4 z-20">
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="h-12 w-12 rounded-full shadow-lg border border-primary/20 hover:scale-110 transition-transform"
                            onClick={() => navigateToPage(currentPage - 1)}
                            disabled={currentPage <= 1}
                        >
                            <ChevronRight className="h-6 w-6" />
                        </Button>
                    </div>
                </div>

                {/* Bottom Slider Control */}
                <div className="mt-12 flex flex-col items-center gap-4">
                    <input 
                        type="range" 
                        min="1" 
                        max={TOTAL_PAGES} 
                        value={currentPage}
                        onChange={(e) => navigateToPage(parseInt(e.target.value))}
                        className="w-full h-2 bg-primary/20 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <div className="flex justify-between w-full text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        <span>Juz 1</span>
                        <span>{c.page} {currentPage}</span>
                        <span>Juz 30</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Utility function for class names
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function ThirtyJuzQuranPage() {
    return (
        <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>}>
            <MushafContent />
        </Suspense>
    );
}
