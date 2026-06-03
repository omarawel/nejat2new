
"use client"

import { useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { useRouter, useSearchParams } from 'next/navigation';
import { setLastRead } from '@/lib/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const TOTAL_PAGES = 604;

function MushafContent() {
    const { language } = useLanguage();
    const c = {
        de: {
            title: "Digitaler Mushaf",
            page: "Seite",
            backToQuran: "Zurück zum Koran",
            loading: "Lade Mushaf-Seite..."
        },
        en: {
            title: "Digital Mushaf",
            page: "Page",
            backToQuran: "Back to Quran",
            loading: "Loading Mushaf page..."
        }
    }[language === 'de' ? 'de' : 'en'];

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
        setLastRead('quran', { surah: 0, surahName: `Seite ${pageNumber}` });
    }, [searchParams]);

    const navigateToPage = (newPage: number) => {
        if (newPage < 1 || newPage > TOTAL_PAGES) return;
        setIsLoading(true);
        router.push(`/quran/30juz?page=${newPage}`);
    };

    const handleInputSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const num = parseInt(pageInput, 10);
        if (!isNaN(num)) {
            navigateToPage(num);
        }
    };

    // Professional Quran image API (EveryAyah is stable and uses 3-digit format)
    const pageImageSource = `https://everyayah.com/data/images_png/${String(currentPage).padStart(3, '0')}.png`;

    return (
        <div className="min-h-screen bg-[#fdfaf1] dark:bg-[#121212] py-4 md:py-8">
            <div className="container mx-auto px-4 max-w-4xl">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8">
                    <Button variant="ghost" size="sm" onClick={() => router.push('/quran')} className="hover:bg-primary/10 text-primary">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToQuran}
                    </Button>
                    
                    <h1 className="text-2xl font-bold tracking-tight text-primary font-serif">{c.title}</h1>

                    <form onSubmit={handleInputSubmit} className="flex items-center gap-2">
                        <span className="text-sm font-medium text-muted-foreground">{c.page}</span>
                        <Input 
                            value={pageInput} 
                            onChange={(e) => setPageInput(e.target.value)}
                            className="w-16 h-8 text-center bg-white dark:bg-gray-900 border-primary/20"
                        />
                        <span className="text-sm text-muted-foreground">/ {TOTAL_PAGES}</span>
                    </form>
                </div>

                <div className="relative flex justify-center">
                    {/* Main Mushaf Frame */}
                    <Card className="w-full max-w-2xl bg-[#fffef7] dark:bg-[#1a1a1a] border-none shadow-2xl overflow-hidden relative group">
                        {/* Ornamental double border like in Muslim Pro */}
                        <div className="absolute inset-0 pointer-events-none border-[16px] border-double border-primary/10 z-10 rounded-lg"></div>
                        <div className="absolute inset-4 pointer-events-none border border-primary/5 z-10 rounded-md"></div>
                        
                        <CardContent className="p-4 sm:p-10 flex justify-center items-center relative">
                            {isLoading && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#fffef7]/90 dark:bg-[#1a1a1a]/90 z-20">
                                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                    <p className="text-sm font-medium animate-pulse text-primary/60">{c.loading}</p>
                                </div>
                            )}
                            
                            <div className="relative w-full aspect-[7/10] bg-[url('https://www.transparenttextures.com/patterns/old-paper.png')] rounded-sm">
                                <img
                                    src={pageImageSource}
                                    alt={`Quran Page ${currentPage}`}
                                    className={cn(
                                        "w-full h-full object-contain transition-all duration-500 select-none",
                                        isLoading ? "opacity-0 scale-95" : "opacity-100 scale-100"
                                    )}
                                    onLoad={() => setIsLoading(false)}
                                    onError={(e) => {
                                        console.error("Image failed to load:", e);
                                        setIsLoading(false);
                                    }}
                                />
                            </div>
                        </CardContent>

                        {/* Footer Indicator */}
                        <div className="bg-primary/5 py-3 px-8 border-t border-primary/10 flex justify-between items-center">
                            <span className="text-[10px] font-bold text-primary/40 tracking-widest uppercase">Nejat Pro Digital Mushaf</span>
                            <span className="text-xs font-serif italic text-primary/70">{c.page} {currentPage}</span>
                        </div>
                    </Card>

                    {/* Navigation Buttons (Always visible on mobile, hover on desktop) */}
                    <div className="absolute inset-y-0 left-0 flex items-center -translate-x-1/2 sm:-translate-x-full pr-4 z-20">
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="h-12 w-12 rounded-full shadow-lg border border-primary/20 bg-white hover:bg-primary hover:text-white transition-all"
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
                            className="h-12 w-12 rounded-full shadow-lg border border-primary/20 bg-white hover:bg-primary hover:text-white transition-all"
                            onClick={() => navigateToPage(currentPage - 1)}
                            disabled={currentPage <= 1}
                        >
                            <ChevronRight className="h-6 w-6" />
                        </Button>
                    </div>
                </div>

                {/* Progress Scrubber */}
                <div className="mt-12 flex flex-col items-center gap-4">
                    <input 
                        type="range" 
                        min="1" 
                        max={TOTAL_PAGES} 
                        value={currentPage}
                        onChange={(e) => navigateToPage(parseInt(e.target.value))}
                        className="w-full h-1.5 bg-primary/10 rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                    <div className="flex justify-between w-full text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] px-2">
                        <span>Al-Fatiha</span>
                        <span className="text-primary">{c.page} {currentPage}</span>
                        <span>An-Nas</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ThirtyJuzQuranPage() {
    return (
        <Suspense fallback={<div className="flex justify-center p-12"><Loader2 className="animate-spin text-primary" /></div>}>
            <MushafContent />
        </Suspense>
    );
}
