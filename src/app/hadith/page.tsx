
"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Terminal, Search, Eye, EyeOff, Play, Loader, Pause, ArrowLeft, Download, WifiOff, Star, Sparkles, Loader2, Info } from "lucide-react"
import { useEffect, useState, useMemo, FormEvent, useRef, useCallback } from "react"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { getSurahList, storeSurahList, getSurahEdition, storeSurahEdition, isQuranDownloaded, clearOfflineQuranData } from "@/lib/quran-offline"
import { Progress } from "@/components/ui/progress"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth } from "@/lib/firebase"
import { useToast, toast } from "@/hooks/use-toast"
import { addFavorite } from "@/lib/favorites"
import { canAccessFeature } from "@/lib/user-usage"
import { AdBanner } from "@/components/ad-banner"
import { setLastRead } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";
import type { Hadith, HadithCollection, EditionInfo } from './types';


const content = {
    de: {
        title: "Hadith-Sammlung",
        description: "Anleitung aus dem Leben und den Aussprüchen des Propheten Muhammad (ﷺ).",
        searchCollection: "Sammlung durchsuchen",
        searchPlaceholder: "z.B. Gebet, 23, Fasten...",
        chapter: "Kapitel",
        showing: "Zeige",
        to: "bis",
        of: "von",
        hadiths: "Hadithe",
        goToPage: "Gehe zu",
        errorLoading: "Fehler beim Laden der Hadithe",
        searchErrorTitle: "Suchfehler",
        noHadithsFound: "Keine Hadithe gefunden.",
        backToFeatures: "Zurück zu den Funktionen",
        toastFavoriteSaved: "Favorit gespeichert!",
        toastErrorSaving: "Fehler beim Speichern.",
        loginToSave: "Anmelden zum Speichern",
        save: "Speichern",
        collection: "Sammlung",
        languageNoticeTitle: "Sprachhinweis",
        languageNotice: "Bitte beachte: Die Hadith-Sammlungen sind derzeit nur auf Englisch verfügbar. Wir arbeiten daran, in Zukunft deutsche Übersetzungen hinzuzufügen.",
        chooseCollection: "Wähle eine Sammlung"
    },
    en: {
        title: "Collection of Hadith",
        description: "Guidance from the life and sayings of the Prophet Muhammad (ﷺ).",
        searchCollection: "Search collection",
        searchPlaceholder: "e.g. prayer, 23, fasting...",
        chapter: "Chapter",
        showing: "Showing",
        to: "to",
        of: "of",
        hadiths: "hadiths",
        goToPage: "Go",
        errorLoading: "Error Loading Hadiths",
        searchErrorTitle: "Search Error",
        noHadithsFound: "No hadiths found.",
        backToFeatures: "Back to Features",
        toastFavoriteSaved: "Favorite saved!",
        toastErrorSaving: "Error saving favorite.",
        loginToSave: "Login to save",
        save: "Save",
        collection: "Collection",
        languageNoticeTitle: "Language Notice",
        languageNotice: "Please note: The Hadith collections are currently only available in English. We are working on adding German translations in the future.",
        chooseCollection: "Choose a Collection"
    }
}

export default function HadithPage() {
    const { language } = useLanguage();
    const c = content[language];
    
    const [editions, setEditions] = useState<EditionInfo[]>([]);
    const [selectedEdition, setSelectedEdition] = useState('eng-bukhari');
    const [collection, setCollection] = useState<HadithCollection | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('');
    
    useEffect(() => {
        const fetchEditions = async () => {
            try {
                const response = await fetch('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions.json');
                const data = await response.json();
                const englishEditions = Object.values(data).filter((e: any) => e.language === 'en') as EditionInfo[];
                setEditions(englishEditions);
            } catch (err) {
                 console.error("Failed to fetch editions:", err);
            }
        };
        fetchEditions();
    }, []);

    useEffect(() => {
        const fetchHadithCollection = async () => {
            if (!selectedEdition) return;

            setLoading(true);
            setError(null);
            setCollection(null);
            setFilter('');

            try {
                const response = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${selectedEdition}.json`);
                if (!response.ok) {
                    throw new Error(c.errorLoading);
                }
                const data: HadithCollection = await response.json();
                setCollection(data);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An unknown error occurred');
            } finally {
                setLoading(false);
            }
        };

        fetchHadithCollection();
    }, [selectedEdition, c.errorLoading]);

    const filteredHadiths = useMemo(() => {
        if (!collection) return [];
        if (!filter) return collection.hadiths;
        
        return collection.hadiths.filter(hadith =>
            hadith.text.toLowerCase().includes(filter.toLowerCase()) ||
            hadith.hadithnumber.toString().includes(filter)
        );
    }, [collection, filter]);

    const HadithContent = ({ hadith, collectionName }: { hadith: Hadith, collectionName: string }) => {
        const { language } = useLanguage();
        const c = content[language];
        const [user] = useAuthState(auth);
        const { toast } = useToast();
        const [isSaving, setIsSaving] = useState(false);
        
        const handleSaveFavorite = async () => {
            if (!user) {
                 toast({
                    title: c.loginToSave,
                    description: "You need to be logged in to save favorites.",
                    variant: 'destructive'
                });
                return;
            }
            setIsSaving(true);
            const textToSave = `Hadith ${hadith.hadithnumber} (${collectionName})\n\n${hadith.text}`;
            try {
                await addFavorite(user.uid, textToSave);
                toast({ title: c.toastFavoriteSaved });
            } catch (error) {
                toast({ title: c.toastErrorSaving, variant: 'destructive' });
            } finally {
                setIsSaving(false);
            }
        };
        
        useEffect(() => {
            setLastRead('hadith', { collection: collectionName, hadithNumber: hadith.hadithnumber.toString() });
        }, [hadith, collectionName]);
    
        return (
            <div className="space-y-4 text-base">
                <p className="text-foreground/90">{hadith.text}</p>
                <div className="flex justify-end pt-2 border-t">
                    <Button variant="ghost" size="sm" onClick={handleSaveFavorite} disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Star className="mr-2 h-4 w-4"/>}
                        {user ? c.save : c.loginToSave}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
             <Button asChild variant="ghost" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    {c.backToFeatures}
                </Link>
            </Button>
            <header className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-primary">
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
                 {collection && <p className="font-semibold mt-1">{c.collection}: {collection.metadata.name}</p>}
            </header>
            
            <Alert className="max-w-3xl mx-auto mb-8">
              <Info className="h-4 w-4" />
              <AlertTitle>{c.languageNoticeTitle}</AlertTitle>
              <AlertDescription>
                {c.languageNotice}
              </AlertDescription>
            </Alert>

             <div className="max-w-xl mx-auto mb-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="collection-select">{c.chooseCollection}</Label>
                    <Select value={selectedEdition} onValueChange={setSelectedEdition}>
                        <SelectTrigger id="collection-select">
                            <SelectValue placeholder="Select a collection" />
                        </SelectTrigger>
                        <SelectContent>
                            {editions.map(e => (
                                <SelectItem key={e.name} value={e.name}>{e.collection[0].name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                 </div>
                 <div>
                     <Label htmlFor="search-input">{c.searchCollection}</Label>
                    <Input 
                        id="search-input"
                        placeholder={c.searchPlaceholder}
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        disabled={loading || !collection}
                    />
                 </div>
             </div>
             
             <div className="max-w-3xl mx-auto my-8">
                <AdBanner slotId="hadith-page-bottom" />
            </div>

            {loading ? (
                 <div className="space-y-4 max-w-3xl mx-auto">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                 </div>
            ) : error ? (
                <Alert variant="destructive" className="max-w-3xl mx-auto">
                    <Terminal className="h-4 w-4" />
                    <AlertTitle>{c.errorLoading}</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            ) : collection && filteredHadiths.length > 0 ? (
                 <div className="max-w-3xl mx-auto">
                     <Accordion type="single" collapsible className="w-full">
                         {filteredHadiths.slice(0, 100).map((hadith: Hadith) => (
                            <AccordionItem value={hadith.hadithnumber.toString()} key={hadith.hadithnumber}>
                                <AccordionTrigger className="text-left hover:no-underline">
                                    <span className="font-semibold mr-4">Hadith {hadith.hadithnumber}</span>
                                </AccordionTrigger>
                                <AccordionContent className="px-4">
                                   <HadithContent hadith={hadith} collectionName={collection.metadata.name} />
                                </AccordionContent>
                            </AccordionItem>
                         ))}
                     </Accordion>
                      {filteredHadiths.length > 100 && <p className="text-center text-muted-foreground mt-4">Showing first 100 results of {filteredHadiths.length}.</p>}
                 </div>
            ) : (
                <p className="text-center text-muted-foreground">{c.noHadithsFound}</p>
            )}
        </div>
    );
}
