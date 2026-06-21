
"use client"

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ChevronRight, ArrowLeft, Loader2, Maximize2, Minimize2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const TOTAL_PAGES = 604;

export default function Quran30JuzPage() {
  const { language } = useLanguage();
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [error, setError] = useState(false);

  const c = {
    de: {
      title: "Digitaler Mushaf (30 Juz)",
      description: "Lies den Heiligen Koran in der originalen Madinah-Ansicht. Navigiere durch alle 604 Seiten.",
      page: "Seite",
      of: "von",
      next: "Weiter",
      prev: "Zurück",
      goTo: "Gehe zu Seite",
      back: "Zurück zu den Funktionen",
      loading: "Lade Mushaf-Seite...",
      error: "Bild konnte nicht geladen werden. Bitte versuche es erneut.",
    },
    en: {
      title: "Digital Mushaf (30 Juz)",
      description: "Read the Holy Quran in the original Madinah view. Navigate through all 604 pages.",
      page: "Page",
      of: "of",
      next: "Next",
      prev: "Previous",
      goTo: "Go to page",
      back: "Back to Features",
      loading: "Loading Mushaf page...",
      error: "Failed to load page image. Please try again.",
    }
  }[language === 'de' ? 'de' : 'en'];

  useEffect(() => {
    setLoading(true);
    setError(false);
  }, [currentPage]);

  const handlePageChange = (val: number[]) => {
    setCurrentPage(val[0]);
  };

  const handleNext = () => {
    if (currentPage < TOTAL_PAGES) setCurrentPage(currentPage + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const jumpToPage = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const pageNum = parseInt(formData.get("pageNumber") as string);
    if (pageNum >= 1 && pageNum <= TOTAL_PAGES) {
      setCurrentPage(pageNum);
    }
  };

  // Using raw.githubusercontent as a very stable source for Quran images
  const imageUrl = `https://raw.githubusercontent.com/quran/quran-images/master/madani/width_1280/${currentPage}.png`;

  return (
    <div className={cn(
      "min-h-screen transition-all duration-300 flex flex-col",
      isFullscreen ? "fixed inset-0 z-[100] bg-background" : "container mx-auto px-4 py-8"
    )}>
      {!isFullscreen && (
        <div className="w-full max-w-4xl mx-auto mb-8">
          <Button asChild variant="ghost" className="mb-4">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {c.back}
            </Link>
          </Button>
          <header className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-primary">{c.title}</h1>
            <p className="text-muted-foreground mt-2">{c.description}</p>
          </header>
        </div>
      )}

      <div className="flex-grow flex flex-col items-center justify-center gap-6 w-full max-w-4xl mx-auto">
        {/* Navigation Controls */}
        <div className="w-full flex items-center justify-between gap-4 p-4 border rounded-xl bg-card shadow-sm sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={handlePrev} disabled={currentPage <= 1}>
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="text-sm font-medium hidden sm:inline">
              {c.page} {currentPage} {c.of} {TOTAL_PAGES}
            </span>
            <Button variant="outline" size="icon" onClick={handleNext} disabled={currentPage >= TOTAL_PAGES}>
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={jumpToPage} className="flex items-center gap-2">
            <Input
              name="pageNumber"
              type="number"
              min="1"
              max={TOTAL_PAGES}
              placeholder={currentPage.toString()}
              className="w-16 h-9"
            />
            <Button type="submit" size="sm" variant="secondary" className="hidden sm:inline-flex">
              {c.goTo}
            </Button>
          </form>

          <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)}>
            {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mushaf Viewer */}
        <div className={cn(
          "relative w-full overflow-hidden flex items-center justify-center bg-paper-texture rounded-2xl border shadow-2xl p-4 sm:p-8",
          isFullscreen ? "flex-grow h-full" : "aspect-[7/10] sm:aspect-[7/10]"
        )}>
          {/* Decorative Border */}
          <div className="absolute inset-2 border-[12px] border-double border-primary/20 rounded-xl pointer-events-none" />
          <div className="absolute inset-4 border border-primary/40 rounded-lg pointer-events-none" />

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/50 backdrop-blur-sm z-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="font-medium text-lg">{c.loading}</p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/80 z-30 p-4">
              <Alert variant="destructive" className="max-w-xs">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{c.error}</AlertDescription>
              </Alert>
              <Button onClick={() => setCurrentPage(currentPage)}>Reload</Button>
            </div>
          )}

          <div className="relative w-full h-full">
            <Image
              src={imageUrl}
              alt={`Quran Page ${currentPage}`}
              fill
              unoptimized
              className={cn(
                "object-contain transition-all duration-500",
                loading ? "opacity-0 scale-95" : "opacity-100 scale-100"
              )}
              onLoadingComplete={() => setLoading(false)}
              onError={() => {
                  setLoading(false);
                  setError(true);
              }}
              priority
            />
          </div>
        </div>

        {/* Slider Navigation */}
        {!isFullscreen && (
          <div className="w-full px-4 py-6">
            <Slider
              defaultValue={[1]}
              value={[currentPage]}
              min={1}
              max={TOTAL_PAGES}
              step={1}
              onValueChange={handlePageChange}
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
  );
}
