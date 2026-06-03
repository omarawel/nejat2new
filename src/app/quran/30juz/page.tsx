
"use client"

import { useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Bookmark, BookOpen } from 'lucide-react';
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
            backToQuran: "Zurück",
            loading: "Lade Mushaf-Seite...",
            jumpTo: "Gehe zu",
            madinahMushaf: "Madinah-Mushaf"
        },
        en: {
            title: "Digital Mushaf",
            page: "Page",
            backToQuran: "Back",
            loading: "Loading page...",
            jumpTo: "Jump to",
            madinahMushaf: "Madinah Mushaf"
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

    // Quran Foundation Images (Madani Mushaf)
    const pageImageSource = `https://raw.githubusercontent.com/quran/quran.com-images/master/data/madani_page_png/${currentPage}.png`;

    return (
        <div className="min-h-screen bg-[#f7f3e9] dark:bg-[#0a0a0a] py-4 md:py-8 transition-colors duration-500">
            <div className="container mx-auto px-4 max-w-4xl">
                
                {/* Header Navigation */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-8 bg-card/50 backdrop-blur-md p-4 rounded-2xl border border-primary/10 shadow-sm">
                    <Button variant="ghost" size="sm" onClick={() => router.push('/quran')} className="hover:bg-primary/10 text-primary">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.backToQuran}
                    </Button>
                    
                    <div className="flex flex-col items-center">
                        <h1 className="text-xl font-bold tracking-tight text-primary font-serif flex items-center gap-2">
                           <BookOpen className="h-5 w-5" /> {c.title}
                        </h1>
                        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">{c.madinahMushaf}</span>
                    </div>

                    <form onSubmit={handleInputSubmit} className="flex items-center gap-2">
                        <span className="text-xs font-bold text-muted-foreground uppercase">{c.page}</span>
                        <Input 
                            value={pageInput} 
                            onChange={(e) => setPageInput(e.target.value)}
                            className="w-14 h-8 text-center bg-background border-primary/20 focus:ring-primary font-mono text-xs"
                        />
                        <span className="text-xs text-muted-foreground">/ {TOTAL_PAGES}</span>
                    </form>
                </div>

                {/* Mushaf Page Container */}
                <div className="relative flex justify-center perspective-[1000px]">
                    <Card className="w-full max-w-[650px] bg-[#fffefc] dark:bg-[#151515] border-none shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden relative rounded-xl transition-all duration-700">
                        
                        {/* Ornamental Golden/Primary Borders */}
                        <div className="absolute inset-0 pointer-events-none border-[12px] md:border-[20px] border-double border-primary/10 z-10"></div>
                        <div className="absolute inset-2 md:inset-4 pointer-events-none border border-primary/5 z-10"></div>
                        
                        <CardContent className="p-4 md:p-12 flex justify-center items-center relative min-h-[500px]">
                            {isLoading && (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#fffefc]/95 dark:bg-[#151515]/95 z-20 transition-opacity">
                                    <div className="relative">
                                        <Loader2 className="h-12 w-12 animate-spin text-primary opacity-20" />
                                        <BookOpen className="absolute inset-0 m-auto h-6 w-6 text-primary animate-pulse" />
                                    </div>
                                    <p className="text-xs font-bold tracking-[0.2em] uppercase text-primary/40">{c.loading}</p>
                                </div>
                            )}
                            
                            <div className="relative w-full aspect-[7/10] flex items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/old-paper.png')] dark:opacity-90">
                                <img
                                    src={pageImageSource}
                                    alt={`Quran Page ${currentPage}`}
                                    className={cn(
                                        "w-full h-full object-contain transition-all duration-700 select-none",
                                        isLoading ? "opacity-0 scale-95 blur-sm" : "opacity-100 scale-100 blur-0"
                                    )}
                                    onLoad={() => setIsLoading(false)}
                                />
                            </div>
                        </CardContent>

                        {/* Page Footer */}
                        <div className="bg-primary/5 py-4 px-8 border-t border-primary/10 flex justify-between items-center relative z-20">
                            <span className="text-[9px] font-black text-primary/30 tracking-[0.3em] uppercase">Nejat Pro Reader</span>
                            <div className="flex items-center gap-2">
                                <div className="h-1.5 w-1.5 rounded-full bg-primary/40"></div>
                                <span className="text-xs font-serif font-bold text-primary/60">{c.page} {currentPage}</span>
                                <div className="h-1.5 w-1.5 rounded-full bg-primary/40"></div>
                            </div>
                        </div>
                    </Card>

                    {/* Desktop Navigation Buttons */}
                    <div className="absolute inset-y-0 left-0 hidden md:flex items-center -translate-x-full pr-6 z-30">
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="h-14 w-14 rounded-full shadow-xl border border-primary/10 bg-white dark:bg-zinc-900 hover:bg-primary hover:text-white transition-all transform hover:scale-110 active:scale-95"
                            onClick={() => navigateToPage(currentPage + 1)}
                            disabled={currentPage >= TOTAL_PAGES}
                        >
                            <ChevronLeft className="h-8 w-8" />
                        </Button>
                    </div>
                    <div className="absolute inset-y-0 right-0 hidden md:flex items-center translate-x-full pl-6 z-30">
                        <Button 
                            variant="secondary" 
                            size="icon" 
                            className="h-14 w-14 rounded-full shadow-xl border border-primary/10 bg-white dark:bg-zinc-900 hover:bg-primary hover:text-white transition-all transform hover:scale-110 active:scale-95"
                            onClick={() => navigateToPage(currentPage - 1)}
                            disabled={currentPage <= 1}
                        >
                            <ChevronRight className="h-8 w-8" />
                        </Button>
                    </div>
                </div>

                {/* Mobile Navigation Controls */}
                <div className="mt-8 flex md:hidden justify-center gap-4">
                     <Button 
                        variant="secondary" 
                        size="lg" 
                        className="flex-1 rounded-2xl shadow-md border border-primary/10"
                        onClick={() => navigateToPage(currentPage + 1)}
                        disabled={currentPage >= TOTAL_PAGES}
                    >
                        <ChevronLeft className="mr-2 h-5 w-5" />
                    </Button>
                    <Button 
                        variant="secondary" 
                        size="lg" 
                        className="flex-1 rounded-2xl shadow-md border border-primary/10"
                        onClick={() => navigateToPage(currentPage - 1)}
                        disabled={currentPage <= 1}
                    >
                        <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                </div>

                {/* Scrubber Slider */}
                <div className="mt-12 bg-card/40 p-6 rounded-3xl border border-primary/5 shadow-inner">
                    <input 
                        type="range" 
                        min="1" 
                        max={TOTAL_PAGES} 
                        value={currentPage}
                        onChange={(e) => navigateToPage(parseInt(e.target.value))}
                        className="w-full h-2 bg-primary/10 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary/80 transition-all"
                    />
                    <div className="flex justify-between w-full mt-4 text-[9px] font-black text-muted-foreground uppercase tracking-[0.25em] px-1">
                        <span>An-Nas</span>
                        <div className="flex items-center gap-2 text-primary">
                            <Bookmark className="h-3 w-3 fill-current" />
                            <span>{c.page} {currentPage}</span>
                        </div>
                        <span>Al-Fatiha</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ThirtyJuzQuranPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-[#f7f3e9]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    <span className="text-xs font-bold tracking-widest text-primary/40 uppercase">Initializing Mushaf...</span>
                </div>
            </div>
        }>
            <MushafContent />
        </Suspense>
    );
}
