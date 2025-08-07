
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
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Terminal, Search, Eye, EyeOff, Play, Pause, Loader, ArrowLeft, Star } from "lucide-react"
import { useEffect, useState, useMemo, FormEvent, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"
import { addFavorite } from "@/lib/favorites"
import { AdBanner } from "@/components/ad-banner"
import { setLastRead } from "@/lib/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export interface Hadith {
  hadithnumber: number;
  text: string;
  grades: { name: string; grade: string }[];
}

export interface HadithCollection {
  metadata: {
    name: string;
    sections: Record<string, string>;
    section_details: Record<string, {
      hadithnumber_first: number;
      hadithnumber_last: number;
      arabicnumber_first: number;
      arabicnumber_last: number;
    }>
  };
  hadiths: Hadith[];
}

export interface EditionInfo {
    name: string;
    collection: { name: string; hasBooks: boolean; hasSections: boolean }[];
    language: string;
    direction: string;
    author: string | null;
    comments: string;
}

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
        collection: "Sammlung",
        selectCollection: "Wähle eine Sammlung",
        loadingCollections: "Lade Sammlungen..."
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
        collection: "Collection",
        selectCollection: "Select a Collection",
        loadingCollections: "Loading collections..."
    }
}

const HadithContent = ({ hadith, collectionName }: { hadith: Hadith, collectionName: string }) => {
    const { language } = useLanguage();
    const c = content[language];
    const [user] = useAuthState(auth);
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    
    const handleSaveFavorite = async () => {
        if (!user) return;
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
    }
    
    useEffect(() => {
        setLastRead('hadith', { collection: collectionName, hadithNumber: hadith.hadithnumber.toString() });
    }, [hadith, collectionName]);

    return (
        <div className="space-y-4 text-base">
            <p className="text-foreground/90">{hadith.text}</p>
            <div className="flex justify-end pt-2 border-t">
                <Button variant="ghost" size="sm" onClick={handleSaveFavorite} disabled={!user || isSaving}>
                    {isSaving ? <Loader className="mr-2 h-4 w-4 animate-spin"/> : <Star className="mr-2 h-4 w-4"/>}
                    {c.loginToSave}
                </Button>
            </div>
        </div>
    )
}

export default function HadithPage() {
    const { language } = useLanguage();
    const c = content[language];
    
    const [allEditions, setAllEditions] = useState<EditionInfo[]>([]);
    const [selectedEdition, setSelectedEdition] = useState<string>('eng-bukhari');
    const [collection, setCollection] = useState<HadithCollection | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('');

    useEffect(() => {
        const fetchEditions = async () => {
            try {
                const response = await fetch('https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions.json');
                 if (!response.ok) {
                    throw new Error('Could not fetch editions list');
                }
                const data: Record<string, EditionInfo> = await response.json();
                const editionsArray = Object.values(data).filter(e => e.language === 'en' || e.language === 'de');
                setAllEditions(editionsArray);
            } catch (err) {
                 setError(err instanceof Error ? err.message : 'An unknown error occurred');
            }
        };
        fetchEditions();
    }, []);

    useEffect(() => {
        if (!selectedEdition) return;

        const fetchHadithCollection = async () => {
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
            </header>

            <div className="max-w-xl mx-auto mb-8 space-y-4">
                 <div>
                    <Label htmlFor="collection-select">{c.selectCollection}</Label>
                    <Select
                        value={selectedEdition}
                        onValueChange={setSelectedEdition}
                        disabled={allEditions.length === 0}
                    >
                        <SelectTrigger id="collection-select">
                            <SelectValue placeholder={c.loadingCollections} />
                        </SelectTrigger>
                        <SelectContent>
                            {allEditions.map(edition => (
                                <SelectItem key={edition.name} value={edition.name}>
                                    {edition.collection[0].name} ({edition.language})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                 </div>
                 <div className="flex gap-2">
                    <Input 
                        placeholder={c.searchPlaceholder}
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        disabled={loading || !collection}
                    />
                 </div>
             </div>
             
             <div className="max-w-xl mx-auto my-8">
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
