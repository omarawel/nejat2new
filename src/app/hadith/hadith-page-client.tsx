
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
import { useEffect, useState, useMemo, useCallback, useRef } from "react"
import Link from "next/link"
import { useLanguage } from "@/components/language-provider"
import { useAuthState } from "react-firebase-hooks/auth"
import { auth } from "@/lib/firebase"
import { useToast } from "@/hooks/use-toast"
import { addFavorite } from "@/lib/favorites"
import { setLastRead } from "@/lib/progress";
import type { Hadith, HadithCollection } from './types';

const HADITH_BOOKS = [
    { key: 'bukhari', label: 'Sahih al-Bukhari' },
    { key: 'muslim', label: 'Sahih Muslim' },
    { key: 'nawawi', label: 'Imam Nawawi — 40 Hadith' },
    { key: 'abudawud', label: 'Sunan Abi Dawud' },
    { key: 'tirmidhi', label: 'Jami at-Tirmidhi' },
    { key: 'nasai', label: "Sunan an-Nasa'i" },
    { key: 'ibnmajah', label: 'Sunan Ibn Majah' },
] as const;

type HadithBookKey = (typeof HADITH_BOOKS)[number]['key'];

interface HadithLanguageOption {
    code: 'en' | 'ar' | 'de' | 'am' | 'tr' | 'fr' | 'es' | 'pt' | 'ur' | 'id' | 'bn';
    label: string;
    apiPrefix?: string;
    dir?: 'ltr' | 'rtl';
    missingBooks?: HadithBookKey[];
    autoTranslateOnly?: boolean;
}

const HADITH_LANGUAGES: readonly HadithLanguageOption[] = [
    { code: 'en', label: 'English', apiPrefix: 'eng', dir: 'ltr' },
    { code: 'de', label: 'Deutsch (Auto)', dir: 'ltr', autoTranslateOnly: true },
    { code: 'am', label: 'አማርኛ · Amharic (Auto)', dir: 'ltr', autoTranslateOnly: true },
    { code: 'ar', label: 'العربية (Arabic)', apiPrefix: 'ara', dir: 'rtl' },
    { code: 'tr', label: 'Türkçe (Turkish)', apiPrefix: 'tur', dir: 'ltr' },
    { code: 'fr', label: 'Français (French)', apiPrefix: 'fra', dir: 'ltr', missingBooks: ['tirmidhi'] },
    { code: 'es', label: 'Español (Auto)', dir: 'ltr', autoTranslateOnly: true },
    { code: 'pt', label: 'Português (Auto)', dir: 'ltr', autoTranslateOnly: true },
    { code: 'ur', label: 'اردو (Urdu)', apiPrefix: 'urd', dir: 'rtl', missingBooks: ['nawawi'] },
    { code: 'id', label: 'Bahasa Indonesia', apiPrefix: 'ind', dir: 'ltr', missingBooks: ['nawawi'] },
    { code: 'bn', label: 'বাংলা (Bengali)', apiPrefix: 'ben', dir: 'ltr' },
] as const;

type HadithLangCode = (typeof HADITH_LANGUAGES)[number]['code'];

const PAGE_SIZE = 50;
const TRANSLATE_CHUNK_SIZE = 2200;

function splitIntoChunks(text: string, maxLen: number): string[] {
    if (text.length <= maxLen) return [text];
    const chunks: string[] = [];
    let remaining = text.trim();
    while (remaining.length > maxLen) {
        let cut = remaining.lastIndexOf('. ', maxLen);
        if (cut < maxLen * 0.4) cut = remaining.lastIndexOf(' ', maxLen);
        if (cut < 1) cut = maxLen;
        chunks.push(remaining.slice(0, cut + 1).trim());
        remaining = remaining.slice(cut + 1).trim();
    }
    if (remaining.length > 0) chunks.push(remaining);
    return chunks;
}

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
        chooseLanguage: "Sprache",
        languageNoticeTitle: "Sprachhinweis",
        languageNoticeNative: "Diese Sammlung wird direkt in der gewählten Sprache geladen.",
        languageNoticeAuto: "Für Deutsch, Amharisch, Spanisch und Portugiesisch werden Hadithe beim Öffnen automatisch aus dem Englischen übersetzt. Die Suche verwendet die englische Quelle.",
        chooseCollection: "Sammlung wählen",
        translating: "Übersetzung wird geladen…",
        translationFailed: "Automatische Übersetzung derzeit nicht verfügbar – Originaltext wird angezeigt.",
        autoTranslatedBadge: "Automatisch übersetzt",
        showOriginal: "Englisches Original anzeigen",
        hideOriginal: "Original ausblenden",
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
        chooseLanguage: "Language",
        languageNoticeTitle: "Language Notice",
        languageNoticeNative: "This collection is loaded directly in the selected language.",
        languageNoticeAuto: "For German, Amharic, Spanish, and Portuguese, each Hadith is automatically translated from English when opened. Search uses the English source.",
        chooseCollection: "Choose a Collection",
        translating: "Translating Hadith…",
        translationFailed: "Automatic translation is temporarily unavailable — showing original text.",
        autoTranslatedBadge: "Auto-translated",
        showOriginal: "Show English original",
        hideOriginal: "Hide original",
    }
}

function HadithContent({
    hadith,
    collectionName,
    c,
    dir,
    needsAutoTranslate,
    targetLang,
    cacheKey,
    translationCacheRef,
}: {
    hadith: Hadith;
    collectionName: string;
    c: typeof content['de'] | typeof content['en'];
    dir: 'ltr' | 'rtl';
    needsAutoTranslate: boolean;
    targetLang: HadithLangCode;
    cacheKey: string;
    translationCacheRef: React.MutableRefObject<Map<string, string>>;
}) {
    const [user] = useAuthState(auth);
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [translatedText, setTranslatedText] = useState<string | null>(() =>
        needsAutoTranslate ? translationCacheRef.current.get(cacheKey) || null : null
    );
    const [translating, setTranslating] = useState(false);
    const [translationError, setTranslationError] = useState(false);
    const [showOriginal, setShowOriginal] = useState(false);

    useEffect(() => {
        if (!needsAutoTranslate) {
            setTranslatedText(null);
            setTranslating(false);
            setTranslationError(false);
            return;
        }

        const cachedInMem = translationCacheRef.current.get(cacheKey);
        if (cachedInMem) {
            setTranslatedText(cachedInMem);
            setTranslating(false);
            setTranslationError(false);
            return;
        }

        try {
            const cachedSession = window.sessionStorage.getItem(`nejat-ht:${cacheKey}`);
            if (cachedSession) {
                translationCacheRef.current.set(cacheKey, cachedSession);
                setTranslatedText(cachedSession);
                setTranslating(false);
                setTranslationError(false);
                return;
            }
        } catch {
            // ignore storage errors
        }

        let cancelled = false;
        const runTranslation = async () => {
            setTranslating(true);
            setTranslationError(false);
            try {
                const chunks = splitIntoChunks(hadith.text, TRANSLATE_CHUNK_SIZE);
                const translatedChunks: string[] = [];
                for (const chunk of chunks) {
                    const res = await fetch('/api/translate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            text: chunk,
                            sourceLang: 'en',
                            targetLang,
                        }),
                    });
                    if (!res.ok) throw new Error('TRANSLATE_FAILED');
                    const data = (await res.json()) as { ok?: boolean; translatedText?: string };
                    if (!data.ok || !data.translatedText) throw new Error('TRANSLATE_FAILED');
                    translatedChunks.push(data.translatedText);
                }
                const combined = translatedChunks.join(' ');
                if (!cancelled) {
                    translationCacheRef.current.set(cacheKey, combined);
                    try {
                        window.sessionStorage.setItem(`nejat-ht:${cacheKey}`, combined);
                    } catch {
                        // ignore storage quota errors
                    }
                    setTranslatedText(combined);
                }
            } catch {
                if (!cancelled) {
                    setTranslationError(true);
                }
            } finally {
                if (!cancelled) {
                    setTranslating(false);
                }
            }
        };

        void runTranslation();
        return () => {
            cancelled = true;
        };
    }, [needsAutoTranslate, cacheKey, hadith.text, targetLang, translationCacheRef]);

    const activeText = needsAutoTranslate && translatedText ? translatedText : hadith.text;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(`Hadith ${hadith.hadithnumber} (${collectionName})\n\n${activeText}`);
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
        const textToSave = `Hadith ${hadith.hadithnumber} (${collectionName})\n\n${activeText}`;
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
        <div className="space-y-3 text-base">
            {needsAutoTranslate && translating && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
                    <span>{c.translating}</span>
                </div>
            )}
            {needsAutoTranslate && translationError && (
                <p className="text-xs text-amber-600 dark:text-amber-400">{c.translationFailed}</p>
            )}
            {needsAutoTranslate && translatedText && !translating && (
                <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {c.autoTranslatedBadge}
                </p>
            )}
            <p
                dir={dir}
                className="text-foreground/90 leading-relaxed whitespace-pre-wrap break-words"
            >
                {activeText}
            </p>
            {needsAutoTranslate && translatedText && showOriginal && (
                <p
                    dir="ltr"
                    className="pt-2 border-t border-border/60 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap break-words"
                >
                    {hadith.text}
                </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t">
                <div>
                    {needsAutoTranslate && translatedText && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-muted-foreground"
                            onClick={() => setShowOriginal((prev) => !prev)}
                        >
                            {showOriginal ? c.hideOriginal : c.showOriginal}
                        </Button>
                    )}
                </div>
                <div className="flex flex-wrap justify-end gap-2">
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
        </div>
    );
}

export default function HadithPageClient() {
    const { language } = useLanguage();
    const c = content[language] || content.de;

    const [bookKey, setBookKey] = useState<HadithBookKey>('bukhari');
    const [hadithLang, setHadithLang] = useState<HadithLangCode>('en');
    const [collection, setCollection] = useState<HadithCollection | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState('');
    const [page, setPage] = useState(1);
    const [openItem, setOpenItem] = useState<string>('');
    const translationCacheRef = useRef<Map<string, string>>(new Map());

    const langConfig = useMemo(
        () => HADITH_LANGUAGES.find((l) => l.code === hadithLang) || HADITH_LANGUAGES[0],
        [hadithLang]
    );

    const hasNativeEdition = Boolean(
        langConfig.apiPrefix && !langConfig.missingBooks?.includes(bookKey)
    );
    const needsAutoTranslate = !hasNativeEdition && hadithLang !== 'en';
    const editionId = hasNativeEdition ? `${langConfig.apiPrefix}-${bookKey}` : `eng-${bookKey}`;
    const textDir: 'ltr' | 'rtl' = hasNativeEdition ? (langConfig.dir || 'ltr') : 'ltr';

    useEffect(() => {
        let cancelled = false;
        const fetchHadithCollection = async () => {
            setLoading(true);
            setError(null);
            setCollection(null);
            setFilter('');
            setPage(1);
            setOpenItem('');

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

        void fetchHadithCollection();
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

    const handleAccordionChange = useCallback((value: string) => {
        setOpenItem(value);
        if (value && collection) {
            const numberPart = value.split('-')[0];
            setLastRead('hadith', { collection: collection.metadata.name, hadithNumber: numberPart });
        }
    }, [collection]);

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
            <header className="text-center mb-4 sm:mb-6">
                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-2xl mx-auto">{c.description}</p>
                 {collection && <p className="font-semibold mt-2 text-sm text-primary">{c.collection}: {collection.metadata.name}</p>}
                 <div className="mt-3 flex justify-center">
                    <Button asChild variant="outline" size="sm" className="min-h-[40px] gap-1.5">
                        <Link href={`/reminders?category=hadith&path=/hadith&title=${encodeURIComponent(language === 'de' ? 'Authentische Hadithe studieren' : 'Study Authentic Hadiths')}`}>
                            <Bell className="h-4 w-4 text-primary" />
                            <span>{language === 'de' ? 'Erinnerung planen' : 'Set Reminder'}</span>
                        </Link>
                    </Button>
                 </div>
            </header>

            {needsAutoTranslate && (
                <Alert className="max-w-3xl mx-auto mb-5">
                  <Info className="h-4 w-4" />
                  <AlertTitle>{c.languageNoticeTitle}</AlertTitle>
                  <AlertDescription>
                    {c.languageNoticeAuto}
                  </AlertDescription>
                </Alert>
            )}

             <div className="max-w-3xl mx-auto mb-6 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                 <div>
                     <Label htmlFor="collection-select">{c.chooseCollection}</Label>
                     <Select value={bookKey} onValueChange={(v) => setBookKey(v as HadithBookKey)}>
                         <SelectTrigger id="collection-select">
                             <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                             {HADITH_BOOKS.map((book) => (
                                 <SelectItem key={book.key} value={book.key}>{book.label}</SelectItem>
                             ))}
                         </SelectContent>
                     </Select>
                 </div>
                 <div>
                     <Label htmlFor="language-select">{c.chooseLanguage}</Label>
                     <Select value={hadithLang} onValueChange={(v) => setHadithLang(v as HadithLangCode)}>
                         <SelectTrigger id="language-select">
                             <SelectValue />
                         </SelectTrigger>
                         <SelectContent>
                             {HADITH_LANGUAGES.map((lang) => (
                                 <SelectItem key={lang.code} value={lang.code}>{lang.label}</SelectItem>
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
                     <Accordion type="single" collapsible value={openItem} className="w-full" onValueChange={handleAccordionChange}>
                         {pagedHadiths.map((hadith: Hadith, idx: number) => {
                            const itemKey = `${hadith.hadithnumber}-${startIdx + idx}`;
                            const preview = hadith.text.replace(/\s+/g, ' ').trim().slice(0, 95);
                            const cacheKey = `${bookKey}:${hadith.hadithnumber}:${hadithLang}`;
                            return (
                                <AccordionItem value={itemKey} key={itemKey} className="overflow-hidden">
                                    <AccordionTrigger className="w-full text-left hover:no-underline gap-3">
                                        <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-left min-w-0 flex-1">
                                            <span className="font-semibold text-primary shrink-0">Hadith {hadith.hadithnumber}</span>
                                            <span
                                                dir={textDir}
                                                className="text-sm font-normal text-muted-foreground line-clamp-2 break-words leading-snug"
                                            >
                                                {preview}{hadith.text.length > 95 ? '…' : ''}
                                            </span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-2 sm:px-4">
                                       {openItem === itemKey && (
                                           <HadithContent
                                               hadith={hadith}
                                               collectionName={collection.metadata.name}
                                               c={c}
                                               dir={hasNativeEdition ? textDir : 'ltr'}
                                               needsAutoTranslate={needsAutoTranslate}
                                               targetLang={hadithLang}
                                               cacheKey={cacheKey}
                                               translationCacheRef={translationCacheRef}
                                           />
                                       )}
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
