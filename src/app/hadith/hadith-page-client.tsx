
"use client"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Terminal, Star, Loader2, Info, Copy, Check, ChevronLeft, ChevronRight, Bell } from "lucide-react"
import { useEffect, useState, useMemo } from "react"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"
import { addFavorite } from "@/lib/favorites"
import { setLastRead } from "@/lib/progress";
import type { Hadith, HadithCollection } from './types';

const HADITH_EDITIONS = [
    { id: 'eng-bukhari', label: 'Sahih al-Bukhari' },
    { id: 'eng-muslim', label: 'Sahih Muslim' },
    { id: 'eng-nawawi', label: 'Imam Nawawi — 40 Hadith' },
    { id: 'eng-abudawud', label: 'Sunan Abi Dawud' },
    { id: 'eng-tirmidhi', label: 'Jami at-Tirmidhi' },
    { id: 'eng-nasai', label: "Sunan an-Nasa'i" },
    { id: 'eng-ibnmajah', label: 'Sunan Ibn Majah' },
] as const;

type HadithEditionId = (typeof HADITH_EDITIONS)[number]['id'];

const PAGE_SIZE = 50;

const content = {
    de: {
        title: "Hadith-Sammlung",
        description: "Anleitung aus dem Leben und den Aussprüchen des Propheten Muhammad (ﷺ).",
        searchCollection: "Sammlung durchsuchen",
        searchPlaceholder: "z.B. prayer, 23, fasting...",
        showing: "Zeige",
        to: "bis",
        of: "von",
        hadiths: "Hadithen",
        previous: "Zurück",
        next: "Weiter",
        page: "Seite",
        errorLoading: "Fehler beim Laden der Hadithe",
        noHadithsFound: "Keine Hadithe gefunden.",
        toastFavoriteSaved: "Favorit gespeichert!",
        toastErrorSaving: "Fehler beim Speichern.",
        loginToSave: "Anmelden zum Speichern",
        loginDescription: "Bitte melde dich an, um Favoriten zu speichern.",
        login: "Anmelden",
        save: "Speichern",
        copy: "Kopieren",
        copied: "Kopiert!",
        collection: "Sammlung",
        languageNoticeTitle: "Sprachhinweis",
        languageNotice: "Bitte beachte: Die vollständigen Hadith-Sammlungen werden aktuell auf Englisch bereitgestellt. Nutze daher englische Suchbegriffe oder Hadith-Nummern.",
        chooseCollection: "Sammlung wählen"
    },
    en: {
        title: "Collection of Hadith",
        description: "Guidance from the life and sayings of the Prophet Muhammad (ﷺ).",
        searchCollection: "Search collection",
        searchPlaceholder: "e.g. prayer, 23, fasting...",
        showing: "Showing",
        to: "to",
        of: "of",
        hadiths: "hadiths",
        previous: "Previous",
        next: "Next",
        page: "Page",
        errorLoading: "Error Loading Hadiths",
        noHadithsFound: "No hadiths found.",
        toastFavoriteSaved: "Favorite saved!",
        toastErrorSaving: "Error saving favorite.",
        loginToSave: "Login to save",
        loginDescription: "You need to be logged in to save favorites.",
        login: "Login",
        save: "Save",
        copy: "Copy",
        copied: "Copied!",
        collection: "Collection",
        languageNoticeTitle: "Language Notice",
        languageNotice: "Full Hadith collections are presented in English.",
        chooseCollection: "Choose a Collection"
    }
}

function HadithContent({
    hadith,
    collectionName,
    c,
}: {
    hadith: Hadith;
    collectionName: string;
    c: typeof content['de'] | typeof content['en'];
}) {
    const [user] = useAuthState(auth);
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(`Hadith ${hadith.hadithnumber} (${collectionName})\n\n${hadith.text}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy hadith:', err);
        }
    };

    const handleSaveFavorite = async () => {
        if (!user) {
            toast({
                title: c.loginToSave,
                description: (
                    <div className="space-y-2">
                        <p>{c.loginDescription}</p>
                        <Button variant="secondary" size="sm" asChild>
                            <Link href="/login">{c.login}</Link>
                        </Button>
                    </div>
                ),
                variant: 'destructive'
            });
            return;
        }
        setIsSaving(true);
        const textToSave = `Hadith ${hadith.hadithnumber} (${collectionName})\n\n${hadith.text}`;
        try {
            await addFavorite(user.uid, textToSave);
            toast({ title: c.toastFavoriteSaved });
        } catch {
            toast({ title: c.toastErrorSaving, variant: 'destructive' });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="space-y-4 text-base">
            <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">{hadith.text}</p>
            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t">
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                    {copied ? <Check className="mr-2 h-4 w-4 text-primary" /> : <Copy className="mr-2 h-4 w-4" />}
                    {copied ? c.copied : c.copy}
                </Button>
                <Button variant="ghost" size="sm" onClick={handleSaveFavorite} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Star className="mr-2 h-4 w-4"/>}
                    {user ? c.save : c.loginToSave}
                </Button>
            </div>
        </div>
    );
}

export default function HadithPageClient() {
    const { language } = useLanguage();
    const c = content[language] || content.de;
    
    const [editionId, setEditionId] = useState<HadithEditionId>('eng-bukhari');
    const [collection, setCollection] = useState<HadithCollection | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('');
    const [page, setPage] = useState(1);
    
    useEffect(() => {
        let cancelled = false;
        const fetchHadithCollection = async () => {
            setLoading(true);
            setError(null);
            setCollection(null);
            setFilter('');
            setPage(1);

            try {
                const response = await fetch(`https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${editionId}.json`);
                if (!response.ok) {
                    throw new Error(c.errorLoading);
                }
                const data: HadithCollection = await response.json();
                if (!cancelled) {
                    const cleanedHadiths = (data.hadiths || []).filter(
                        (h) => typeof h.text === 'string' && h.text.trim().length > 0
                    );
                    setCollection({ ...data, hadiths: cleanedHadiths });
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : c.errorLoading);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchHadithCollection();
        return () => {
            cancelled = true;
        };
    }, [editionId, c.errorLoading]);

    const filteredHadiths = useMemo(() => {
        if (!collection) return [];
        const q = filter.trim().toLowerCase();
        if (!q) return collection.hadiths;
        
        return collection.hadiths.filter(hadith =>
            hadith.text.toLowerCase().includes(q) ||
            hadith.hadithnumber.toString().includes(q)
        );
    }, [collection, filter]);

    const totalPages = Math.max(1, Math.ceil(filteredHadiths.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * PAGE_SIZE;
    const pagedHadiths = filteredHadiths.slice(startIdx, startIdx + PAGE_SIZE);

    const handleAccordionChange = (value: string) => {
        if (value && collection) {
            const numberPart = value.split('-')[0];
            setLastRead('hadith', { collection: collection.metadata.name, hadithNumber: numberPart });
        }
    };

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
            <header className="text-center mb-4 sm:mb-6">
                <h1 className="text-4xl font-bold tracking-tight text-primary">
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
                 {collection && <p className="font-semibold mt-2 text-sm text-primary">{c.collection}: {collection.metadata.name}</p>}
                 <div className="mt-4 flex justify-center">
                    <Button asChild variant="outline" size="sm" className="min-h-[40px] gap-1.5">
                        <Link href={`/reminders?category=hadith&path=/hadith&title=${encodeURIComponent(language === 'de' ? 'Authentische Hadithe studieren' : 'Study Authentic Hadiths')}`}>
                            <Bell className="h-4 w-4 text-primary" />
                            <span>{language === 'de' ? 'Erinnerung planen' : 'Set Reminder'}</span>
                        </Link>
                    </Button>
                 </div>
            </header>
            
            {language === 'de' && (
                <Alert className="max-w-3xl mx-auto mb-8">
                  <Info className="h-4 w-4" />
                  <AlertTitle>{c.languageNoticeTitle}</AlertTitle>
                  <AlertDescription>
                    {c.languageNotice}
                  </AlertDescription>
                </Alert>
            )}

             <div className="max-w-3xl mx-auto mb-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                     <Label htmlFor="collection-select">{c.chooseCollection}</Label>
                     <Select value={editionId} onValueChange={(v) => setEditionId(v as HadithEditionId)}>
                         <SelectTrigger id="collection-select">
                             <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                             {HADITH_EDITIONS.map((ed) => (
                                 <SelectItem key={ed.id} value={ed.id}>{ed.label}</SelectItem>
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
                        onChange={(e) => {
                            setFilter(e.target.value);
                            setPage(1);
                        }}
                        disabled={loading || !collection}
                    />
                 </div>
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
            ) : collection && pagedHadiths.length > 0 ? (
                 <div className="max-w-3xl mx-auto">
                     <p className="text-sm text-muted-foreground mb-4">
                         {c.showing} {startIdx + 1} {c.to} {Math.min(startIdx + PAGE_SIZE, filteredHadiths.length)} {c.of} {filteredHadiths.length} {c.hadiths}
                     </p>
                     <Accordion type="single" collapsible className="w-full" onValueChange={handleAccordionChange}>
                         {pagedHadiths.map((hadith: Hadith, idx: number) => {
                            const itemKey = `${hadith.hadithnumber}-${startIdx + idx}`;
                            const preview = hadith.text.replace(/\s+/g, ' ').trim().slice(0, 95);
                            return (
                                <AccordionItem value={itemKey} key={itemKey}>
                                    <AccordionTrigger className="text-left hover:no-underline gap-3">
                                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-left overflow-hidden">
                                            <span className="font-semibold text-primary shrink-0">Hadith {hadith.hadithnumber}</span>
                                            <span className="text-sm font-normal text-muted-foreground truncate">
                                                {preview}{hadith.text.length > 95 ? '…' : ''}
                                            </span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-4">
                                       <HadithContent hadith={hadith} collectionName={collection.metadata.name} c={c} />
                                    </AccordionContent>
                                </AccordionItem>
                            );
                         })}
                     </Accordion>
                     {totalPages > 1 && (
                         <div className="flex items-center justify-between gap-4 mt-6 pt-4 border-t">
                             <Button
                                 variant="outline"
                                 size="sm"
                                 onClick={() => setPage((p) => Math.max(1, p - 1))}
                                 disabled={safePage <= 1}
                             >
                                 <ChevronLeft className="mr-1 h-4 w-4" />
                                 {c.previous}
                             </Button>
                             <span className="text-sm text-muted-foreground">
                                 {c.page} {safePage} / {totalPages}
                             </span>
                             <Button
                                 variant="outline"
                                 size="sm"
                                 onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                 disabled={safePage >= totalPages}
                             >
                                 {c.next}
                                 <ChevronRight className="ml-1 h-4 w-4" />
                             </Button>
                         </div>
                     )}
                 </div>
            ) : (
                <p className="text-center text-muted-foreground">{c.noHadithsFound}</p>
            )}
        </div>
    );
}
