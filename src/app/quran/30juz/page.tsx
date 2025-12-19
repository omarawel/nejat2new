
"use client"

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, ChevronLeft } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { setLastRead } from '@/lib/progress';

const TOTAL_PAGES = 604;

const content = {
    de: {
        title: "30 Juz Koran",
        description: "Lese den Koran Seite für Seite wie ein physisches Buch (Mushaf).",
        page: "Seite",
        backToQuran: "Zurück zum Koran",
        goToPage: "Gehe zu"
    },
    en: {
        title: "30 Juz Quran",
        description: "Read the Quran page by page, like a physical book (Mushaf).",
        page: "Page",
        backToQuran: "Back to Quran",
        goToPage: "Go to"
    }
}

export default function ThirtyJuzQuranPage() {
    const { language } = useLanguage();
    const c = content[language];
    const router = useRouter();
    const searchParams = useSearchParams();

    const [currentPage, setCurrentPage] = useState(1);
    const [pageInput, setPageInput] = useState("1");

    useEffect(() => {
        const pageFromQuery = searchParams.get('page');
        const pageNumber = parseInt(pageFromQuery || '1', 10);
        if (!isNaN(pageNumber) && pageNumber > 0 && pageNumber <= TOTAL_PAGES) {
            setCurrentPage(pageNumber);
            setPageInput(pageNumber.toString());
        }
    }, [searchParams]);

    useEffect(() => {
        setLastRead('quran', { surah: 0, surahName: `Page ${currentPage}` });
    }, [currentPage]);
    
    const goToPage = (page: number) => {
        if (page > 0 && page <= TOTAL_PAGES) {
            setCurrentPage(page);
            setPageInput(page.toString());
            router.push(`/quran/30juz?page=${page}`);
        }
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
    
    const imageUrl = `https://verses.quran.com/images/mekka/${currentPage}.png`;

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
                 <Card className="w-full max-w-xl shadow-lg">
                    <CardContent className="p-2">
                        <Image
                            key={currentPage} // Force re-render on page change
                            src={imageUrl}
                            alt={`Quran Page ${currentPage}`}
                            width={800}
                            height={1200}
                            className="w-full h-auto rounded-md"
                            priority={true}
                        />
                    </CardContent>
                </Card>

                <div className="flex w-full max-w-xl items-center justify-between">
                     <Button onClick={() => goToPage(currentPage - 1)} disabled={currentPage <= 1}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        {c.page} {currentPage - 1}
                    </Button>
                    <form onSubmit={handlePageSubmit} className="flex items-center gap-2">
                        <Input 
                            type="number" 
                            value={pageInput}
                            onChange={handleInputChange}
                            className="w-20 text-center"
                            min="1"
                            max={TOTAL_PAGES}
                        />
                         <span>/ {TOTAL_PAGES}</span>
                    </form>
                    <Button onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= TOTAL_PAGES}>
                        {c.page} {currentPage + 1}
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
