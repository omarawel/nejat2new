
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
import { Terminal, Search, Eye, EyeOff, Play, Loader, Pause, Download, WifiOff, Star, Sparkles, Loader2, BookOpen } from "lucide-react"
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
import { setLastRead } from "@/lib/progress";
import { Badge } from "@/components/ui/badge";

export interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: string
}

export interface Ayah {
  number: number
  audio: string
  audioSecondary: string[]
  text: string
  numberInSurah: number
  juz: number
  manzil: number
  page: number
  ruku: number
  hizbQuarter: number
  sajda: boolean
  surah?: {
    name: string;
    englishName: string;
    number: number;
  }
}

interface Edition {
  identifier: string
  language: string
  name: string
  englishName: string
  format: string
  type: string
  direction: string
}

interface SurahDetail extends Surah {
  ayahs: Ayah[]
  edition: Edition
}

interface SearchResultAyah {
    number: number;
    text: string;
    surah: Surah;
    numberInSurah: number;
}

interface SearchResults {
    count: number;
    matches: SearchResultAyah[];
}

type LanguageEdition = "en.sahih" | "de.aburida" | "am.sadiq"

const content = {
    de: {
        title: "Der Heilige Koran",
        description: "Durchsuche, lies und reflektiere über die Worte Allahs.",
        backToFeatures: "Zurück zu den Funktionen",
        translationLanguage: "Übersetzungssprache",
        english: "Englisch",
        german: "Deutsch",
        amharic: "Amharisch",
        searchVerse: "Suche nach Vers oder Wort",
        searchPlaceholder: "z.B. Thronvers, 2:255, Barmherzigkeit",
        searchResults: "Suchergebnisse",
        matchSingular: "Treffer",
        matches: "Treffer",
        noResults: "Keine Ergebnisse für deine Anfrage gefunden.",
        openSurah: "Sure öffnen",
        filterSurahs: "Filtere Suren",
        filterPlaceholder: "z.B. Al-Fatihah, 1",
        errorLoading: "Fehler beim Laden der Suren",
        errorSurahDetails: "Fehler beim Laden der Sure-Details",
        errorInvalidData: "Ungültige Daten von der API empfangen",
        errorAudio: "Fehler beim Abspielen des Audios.",
        errorTitle: "Fehler",
        searchError: "Suchanfrage fehlgeschlagen. Bitte versuche es erneut.",
        searchErrorTitle: "Suchfehler",
        offlineAccess: "Offline-Zugriff",
        downloadQuran: "Für Offline-Nutzung herunterladen",
        downloadingQuran: "Koran wird heruntergeladen...",
        downloadComplete: "Download abgeschlossen!",
        downloadFailedTitle: "Download fehlgeschlagen",
        downloadFailedDescription: "Die Koran-Daten konnten nicht heruntergeladen werden.",
        offlineCleared: "Offline-Daten gelöscht",
        clearOfflineData: "Offline-Daten löschen",
        downloadingSurah: "Lade Sure",
        downloaded: "Heruntergeladen",
        offlineReady: "Koran ist offline verfügbar.",
        toastFavoriteSaved: "Favorit gespeichert!",
        toastErrorSaving: "Fehler beim Speichern.",
        loginToSave: "Anmelden zum Speichern",
        proFeature: "Pro-Funktion",
        proFeatureDescription: "Erhalte Offline-Zugriff und unterstütze die App mit einem Upgrade.",
        upgradeNow: "Jetzt upgraden",
        audioProFeature: "Text-to-Speech ist eine Pro-Funktion.",
        loginForAudio: "Melde dich an, um die Audio-Funktion zu nutzen.",
        loginToDownload: "Anmelden zum Herunterladen",
        loginToDownloadDescription: "Bitte melde dich an, um den Koran für die Offline-Nutzung herunterzuladen."
    },
    en: {
        title: "The Holy Quran",
        description: "Browse, read, and reflect upon the words of Allah.",
        backToFeatures: "Back to Features",
        translationLanguage: "Translation Language",
        english: "English",
        german: "German",
        amharic: "Amharic",
        searchVerse: "Search Verse or Word",
        searchPlaceholder: "e.g. Throne Verse, 2:255, mercy",
        searchResults: "Search Results",
        matchSingular: "Match",
        matches: "Matches",
        noResults: "No results found for your query.",
        openSurah: "Open Surah",
        filterSurahs: "Filter Surahs",
        filterPlaceholder: "e.g. Al-Fatihah, 1",
        errorLoading: "Error Loading Surahs",
        errorSurahDetails: "Failed to fetch surah details",
        errorInvalidData: "Invalid data received from API",
        errorAudio: "Failed to play audio.",
        errorTitle: "Error",
        searchError: "Search request failed. Please try again.",
        searchErrorTitle: "Search Error",
        offlineAccess: "Offline Access",
        downloadQuran: "Download for Offline Use",
        downloadingQuran: "Downloading Quran...",
        downloadComplete: "Download Complete!",
        downloadFailedTitle: "Download Failed",
        downloadFailedDescription: "Could not download Quran data.",
        offlineCleared: "Offline Data Cleared",
        clearOfflineData: "Clear Offline Data",
        downloadingSurah: "Downloading Surah",
        downloaded: "Downloaded",
        offlineReady: "Quran is available offline.",
        toastFavoriteSaved: "Favorite saved!",
        toastErrorSaving: "Error saving favorite.",
        loginToSave: "Login to save",
        proFeature: "Pro Feature",
        proFeatureDescription: "Get offline access and support the app by upgrading.",
        upgradeNow: "Upgrade Now",
        audioProFeature: "Text-to-speech is a Pro feature.",
        loginForAudio: "Please log in to use the audio feature.",
        loginToDownload: "Login to Download",
        loginToDownloadDescription: "Please log in to download the Quran for offline use."
    }
}

const SurahDetailContent = ({ surah, languageEdition, c }: { surah: Surah, languageEdition: LanguageEdition, c: typeof content['de'] | typeof content['en'] }) => {
  const { toast } = useToast();
  const [user] = useAuthState(auth);

  const [detail, setDetail] = useState<{ arabic: SurahDetail, translation: SurahDetail, transliteration: SurahDetail } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hiddenAyahs, setHiddenAyahs] = useState<Record<number, boolean>>({});
  
  const [activeAudio, setActiveAudio] = useState<{ ayahNumber: number, audio: HTMLAudioElement } | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const [loadingAudio, setLoadingAudio] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current = null;
      }
    };
  }, []);

  const toggleAyahVisibility = (ayahNumber: number) => {
    setHiddenAyahs(prev => ({ ...prev, [ayahNumber]: !prev[ayahNumber] }));
  };

  const handlePlayAudio = async (ayahNumberGlobal: number) => {
    if (activeAudio?.ayahNumber === ayahNumberGlobal) {
        activeAudio.audio.pause();
        activeAudioRef.current = null;
        setActiveAudio(null);
        return;
    }

    if (activeAudio) {
        activeAudio.audio.pause();
        activeAudioRef.current = null;
    }
    
    setLoadingAudio(ayahNumberGlobal);
    setError(null);
    try {
        const audio = new Audio(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayahNumberGlobal}.mp3`);
        
        audio.onended = () => {
          activeAudioRef.current = null;
          setActiveAudio(null);
        };
        audio.onerror = () => {
             console.error("Audio play failed for URL:", audio.src);
             setError(c.errorAudio);
             activeAudioRef.current = null;
             setActiveAudio(null);
             setLoadingAudio(null);
        }

        await audio.play();
        activeAudioRef.current = audio;
        setActiveAudio({ ayahNumber: ayahNumberGlobal, audio });

    } catch (err) {
      console.error("Failed to play audio", err);
      setError(c.errorAudio);
      activeAudioRef.current = null;
      setActiveAudio(null);
    } finally {
      setLoadingAudio(null);
    }
  };


  const handleSaveFavorite = async (index: number) => {
    if (!user || !detail) return;

    setIsSaving(detail.arabic.ayahs[index].number);
    const textToSave = `Surah ${detail.arabic.name} (${detail.arabic.englishName}), Ayah ${detail.arabic.ayahs[index].numberInSurah}\n\n${detail.arabic.ayahs[index].text}\n\n${detail.translation.ayahs[index].text}`;

    try {
        await addFavorite(user.uid, textToSave);
        toast({ title: c.toastFavoriteSaved });
    } catch (error) {
        toast({ title: c.toastErrorSaving, variant: 'destructive' });
    } finally {
        setIsSaving(null);
    }
  };


  useEffect(() => {
    async function fetchSurahDetail() {
      if (!surah) return
      setLoading(true)
      setError(null)
      setHiddenAyahs({})
      
      const editions = ['quran-uthmani', languageEdition, 'en.transliteration'];
      
      const offlineDataPromises = editions.map(edition => getSurahEdition(surah.number, edition));
      const offlineData = await Promise.all(offlineDataPromises);


      if (offlineData.every(d => d)) {
        const [arabicData, translationData, transliterationData] = offlineData;
        const reconstructedDetail = {
            arabic: {
                ...surah,
                ayahs: arabicData!.text.split('\n').map((text, index) => ({
                    number: parseInt(`${surah.number}${String(index + 1).padStart(3, '0')}`), // Reconstruct ayah number
                    text: text,
                    audio: '', 
                    audioSecondary: [],
                    numberInSurah: index + 1,
                    juz: 0, 
                    manzil: 0,
                    page: 0,
                    ruku: 0,
                    hizbQuarter: 0,
                    sajda: false,
                })),
                edition: { identifier: 'quran-uthmani', language: 'ar', name: 'Quran Uthmani', englishName: 'Quran Uthmani', format: 'text', type: 'quran', direction: 'rtl' },
            } as SurahDetail,
            translation: {
                ...surah,
                 ayahs: translationData!.text.split('\n').map((text, index) => ({
                    number: parseInt(`${surah.number}${String(index + 1).padStart(3, '0')}`),
                    text: text,
                    audio: '', 
                    audioSecondary: [],
                    numberInSurah: index + 1,
                    juz: 0, 
                    manzil: 0,
                    page: 0,
                    ruku: 0,
                    hizbQuarter: 0,
                    sajda: false,
                })),
                edition: { identifier: languageEdition, language: languageEdition.split('.')[0], name: '', englishName: '', format: 'text', type: 'translation', direction: 'ltr' },
            } as SurahDetail,
            transliteration: {
                ...surah,
                 ayahs: transliterationData!.text.split('\n').map((text, index) => ({
                    number: parseInt(`${surah.number}${String(index + 1).padStart(3, '0')}`),
                    text: text,
                    audio: '',
                    audioSecondary: [],
                    numberInSurah: index + 1,
                    juz: 0, 
                    manzil: 0,
                    page: 0,
                    ruku: 0,
                    hizbQuarter: 0,
                    sajda: false,
                })),
                edition: { identifier: 'en.transliteration', language: 'en', name: '', englishName: '', format: 'text', type: 'transliteration', direction: 'ltr' },
            } as SurahDetail,
        };
        setDetail(reconstructedDetail);
        setLoading(false);
        return;
      }
      
      try {
        const response = await fetch(`https://api.alquran.cloud/v1/surah/${surah.number}/editions/quran-uthmani,${languageEdition},en.transliteration`)
        if (!response.ok) {
          throw new Error(c.errorSurahDetails);
        }
        const data = await response.json()
        if (data.code !== 200 || !data.data || data.data.length < 3) {
            throw new Error(c.errorInvalidData);
        }

        setDetail({
            arabic: data.data[0],
            translation: data.data[1],
            transliteration: data.data[2]
        })
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred')
      } finally {
        setLoading(false)
      }
    }
    fetchSurahDetail()
  }, [surah, languageEdition, c.errorSurahDetails, c.errorInvalidData])
  
   useEffect(() => {
    if (detail) {
      setLastRead('quran', { surah: detail.arabic.number, surahName: detail.arabic.englishName });
    }
  }, [detail]);


  if (loading) {
    return (
      <div className="divide-y divide-border">
          {[...Array(3)].map((_, i) => (
              <div key={i} className="px-6 py-4 space-y-3">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
              </div>
          ))}
      </div>
    )
  }

  if (error) {
    return (
        <div className="px-6 py-4">
            <Alert variant="destructive">
                <Terminal className="h-4 w-4" />
                <AlertTitle>{c.errorTitle}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        </div>
    )
  }
  
  if (!detail) return null

  return (
    <div className="divide-y divide-border">
      {detail.arabic.ayahs.map((ayah, index) => {
        const ayahNumber = ayah.number;
        const isHidden = hiddenAyahs[ayahNumber];
        const arabicText = ayah.text;

        const isPlaying = activeAudio?.ayahNumber === ayahNumber;
        const isLoadingAudio = loadingAudio === ayahNumber;
        const isSavingFavorite = isSaving === ayahNumber;

        return (
            <div key={ayahNumber} className="px-6 py-4 space-y-3 relative">
                <div className="flex justify-between items-start gap-3">
                    <p dir="rtl" className={cn("text-2xl font-quranic text-right tracking-wide leading-relaxed flex-1", isHidden ? "opacity-0" : "opacity-100")}>
                        {arabicText}
                        <span className="inline-block mr-2 text-sm text-primary font-sans">({ayah.numberInSurah})</span>
                    </p>
                    <div className="flex items-center shrink-0">
                        <Button variant="ghost" size="icon" onClick={() => handlePlayAudio(ayahNumber)} disabled={isLoadingAudio}>
                            {isLoadingAudio ? <Loader className="h-5 w-5 animate-spin" /> : (isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />)}
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => toggleAyahVisibility(ayahNumber)}>
                            {isHidden ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </Button>
                         <Button variant="ghost" size="icon" onClick={() => handleSaveFavorite(index)} disabled={isSavingFavorite || !user}>
                            {isSavingFavorite ? <Loader className="h-5 w-5 animate-spin" /> : <Star className="h-5 w-5" />}
                        </Button>
                    </div>
                </div>
                <div className={cn("transition-opacity duration-300", isHidden ? "opacity-0 h-0 overflow-hidden" : "opacity-100")}>
                    <p className="text-muted-foreground italic mt-2">{detail.transliteration.ayahs[index]?.text}</p>
                    <p className="text-foreground/90 mt-1">{detail.translation.ayahs[index]?.text}</p>
                </div>
            </div>
        )
      })}
    </div>
  )
}

export default function QuranPageClient() {
    const { language } = useLanguage();
    const c = content[language];
    const [user, loadingAuth] = useAuthState(auth);
    const [hasAccess, setHasAccess] = useState(false);
    const [loadingAccess, setLoadingAccess] = useState(true);

    const [surahs, setSurahs] = useState<Surah[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [filter, setFilter] = useState("")
    const [openSurah, setOpenSurah] = useState<string>("")
    const [languageEdition, setLanguageEdition] = useState<LanguageEdition>(language === 'de' ? "de.aburida" : "en.sahih")
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<SearchResults | null>(null);
    const [searchLoading, setSearchLoading] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    
    // Offline state
    const [isDownloaded, setIsDownloaded] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState(0);

    const checkDownloadStatus = useCallback(async () => {
        if (await isQuranDownloaded()) {
            setIsDownloaded(true);
        }
    }, []);

    useEffect(() => {
        checkDownloadStatus();
        if (!loadingAuth) {
            canAccessFeature(user?.uid || null, 'quran_offline').then(setHasAccess);
        }
         setLoadingAccess(false);
    }, [checkDownloadStatus, user, loadingAuth]);
    
    useEffect(() => {
        if(language === 'de') setLanguageEdition('de.aburida');
        if(language === 'en') setLanguageEdition('en.sahih');
        // 'am' is not a language option, so we just set for de/en
    }, [language])


    useEffect(() => {
        async function fetchSurahList() {
            setLoading(true)
            
            const offlineSurahs = await getSurahList();
            if (offlineSurahs) {
                setSurahs(offlineSurahs);
                setLoading(false);
                return;
            }

            try {
                const response = await fetch("https://api.alquran.cloud/v1/surah")
                if (!response.ok) {
                    throw new Error(c.errorLoading);
                }
                const data = await response.json()
                setSurahs(data.data)
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An unknown error occurred')
            } finally {
                setLoading(false)
            }
        }
        fetchSurahList()
    }, [c.errorLoading])

    useEffect(() => {
        if (loading || surahs.length === 0 || typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        const surahParam = params.get('surah');
        if (surahParam && /^\d+$/.test(surahParam)) {
            const num = parseInt(surahParam, 10);
            if (num >= 1 && num <= 114) {
                setOpenSurah(String(num));
                requestAnimationFrame(() => {
                    const el = document.getElementById(`surah-item-${num}`);
                    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                });
            }
        }
    }, [loading, surahs.length]);
    
    const handleDownloadQuran = async () => {
        if (!user) {
            toast({
                title: c.loginToDownload,
                description: c.loginToDownloadDescription,
                variant: 'destructive',
                action: <Button asChild><Link href="/login">{c.english === "English" ? "Login" : "Anmelden"}</Link></Button>
            });
            return;
        }

        setIsDownloading(true);
        setDownloadProgress(0);

        try {
            const listRes = await fetch("https://api.alquran.cloud/v1/surah");
            const listData = await listRes.json();
            await storeSurahList(listData.data);
            
            const totalSurahs = 114;
            const editions = ['quran-uthmani', 'en.sahih', 'de.aburida', 'en.transliteration'];

            for (let i = 1; i <= totalSurahs; i++) {
                const surahRes = await fetch(`https://api.alquran.cloud/v1/surah/${i}/editions/${editions.join(',')}`);
                const surahData = await surahRes.json();

                if (surahData.code === 200 && surahData.data) {
                    for(let j=0; j < surahData.data.length; j++) {
                        const editionData = { text: surahData.data[j].ayahs.map((a: Ayah) => a.text).join('\n') };
                        await storeSurahEdition(i, editions[j], editionData);
                    }
                }
                setDownloadProgress((i / totalSurahs) * 100);
            }
            toast({ title: c.downloadComplete });
            setIsDownloaded(true);
        } catch (error) {
            toast({ title: c.downloadFailedTitle, description: c.downloadFailedDescription, variant: "destructive"});
            console.error(error);
        } finally {
            setIsDownloading(false);
        }
    }
    
    const handleClearOfflineData = async () => {
        await clearOfflineQuranData();
        setIsDownloaded(false);
        toast({ title: c.offlineCleared });
    }

    const filteredSurahs = useMemo(() => {
        return surahs.filter(surah =>
            surah.name.toLowerCase().includes(filter.toLowerCase()) ||
            surah.englishName.toLowerCase().includes(filter.toLowerCase()) ||
            surah.number.toString().includes(filter)
        )
    }, [surahs, filter])

    const handleJumpToSurah = (surahNumber: number) => {
        setFilter('');
        setOpenSurah(String(surahNumber));
        requestAnimationFrame(() => {
            const el = document.getElementById(`surah-item-${surahNumber}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    };

    const handleSearch = async (e: FormEvent) => {
        e.preventDefault();
        const trimmed = searchQuery.trim();
        if (!trimmed) return;

        setSearchLoading(true);
        setSearchError(null);
        setSearchResults(null);
        
        try {
            const ayahRefMatch = trimmed.match(/^(\d{1,3}):(\d{1,3})$/);
            if (ayahRefMatch) {
                const response = await fetch(`https://api.alquran.cloud/v1/ayah/${ayahRefMatch[1]}:${ayahRefMatch[2]}/${languageEdition}`);
                if (!response.ok) {
                    setSearchResults({ count: 0, matches: [] });
                    return;
                }
                const data = await response.json();
                if (data.code === 200 && data.data) {
                    setSearchResults({
                        count: 1,
                        matches: [
                            {
                                number: data.data.number,
                                text: data.data.text,
                                surah: data.data.surah,
                                numberInSurah: data.data.numberInSurah,
                            },
                        ],
                    });
                    return;
                }
                setSearchResults({ count: 0, matches: [] });
                return;
            }

            const response = await fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(trimmed)}/all/${languageEdition}`);
            if (response.status === 404) {
                setSearchResults({ count: 0, matches: [] });
                return;
            }
            if (!response.ok) {
                throw new Error(c.searchError);
            }
            const data = await response.json();
            if (data.code === 404 || !data.data) {
                setSearchResults({ count: 0, matches: [] });
                return;
            }
            if (data.code !== 200) {
                throw new Error(c.searchError);
            }
            setSearchResults(data.data);

        } catch (error) {
             if (error instanceof Error) {
                setSearchError(error.message);
            }
        } finally {
            setSearchLoading(false);
        }
    }

    return (
        <div className="container mx-auto px-3 pt-3 pb-8 sm:px-4 sm:pt-5 sm:pb-10">
            <header className="text-center mb-4 sm:mb-6">
                <h1 className="text-4xl font-bold tracking-tight text-primary">
                    {c.title}
                </h1>
                <p className="text-muted-foreground mt-2 text-lg max-w-2xl mx-auto">{c.description}</p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <Button asChild size="lg" className="min-h-[44px] gap-2 font-semibold">
                        <Link href="/quran/mushaf">
                            <BookOpen className="h-4 w-4" />
                            <span>{language === "en" ? "Mushaf Mode (Pure Arabic · 30 Juz)" : "Mushaf-Modus (Nur Arabisch · 30 Juz)"}</span>
                        </Link>
                    </Button>
                </div>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
                <Card>
                    <CardHeader>
                        <CardTitle>{c.searchVerse}</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <form onSubmit={handleSearch} className="flex gap-2">
                             <Input 
                                placeholder={c.searchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Button type="submit" disabled={searchLoading}>
                                {searchLoading ? <Loader className="animate-spin" /> : <Search />}
                            </Button>
                         </form>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            {c.offlineAccess}
                             { loadingAccess ? <Skeleton className="h-6 w-16" /> : hasAccess ? (
                                isDownloaded ? <Badge variant="secondary">{c.downloaded}</Badge> : ""
                             ) : (
                                <Badge variant="destructive">{c.proFeature}</Badge>
                             )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex gap-2">
                        {loadingAccess ? <Skeleton className="h-10 w-full" /> : hasAccess ? (
                            isDownloaded ? (
                                <Button variant="outline" onClick={handleClearOfflineData} className="w-full">{c.clearOfflineData}</Button>
                            ) : (
                                <Button onClick={handleDownloadQuran} className="w-full" disabled={isDownloading}>
                                    {isDownloading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Download className="mr-2 h-4 w-4"/>}
                                    {isDownloading ? `${c.downloadingQuran} (${Math.round(downloadProgress)}%)` : c.downloadQuran}
                                </Button>
                            )
                        ) : (
                            <div className="w-full space-y-2">
                                <p className="text-sm text-muted-foreground">{c.proFeatureDescription}</p>
                                <Button asChild className="w-full">
                                    <Link href="/subscribe">
                                        <Sparkles className="mr-2 h-4 w-4"/>
                                        {c.upgradeNow}
                                    </Link>
                                </Button>
                            </div>
                        )}
                       
                    </CardContent>
                </Card>
            </div>
            
            {searchError && (
                 <div className="max-w-3xl mx-auto mb-8">
                     <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>{c.searchErrorTitle}</AlertTitle>
                        <AlertDescription>{searchError}</AlertDescription>
                    </Alert>
                 </div>
            )}
            {searchResults && (
                <div className="max-w-3xl mx-auto mb-8">
                    <h2 className="text-2xl font-bold mb-4">
                        {searchResults.count} {searchResults.count === 1 ? c.matchSingular : c.matches}
                    </h2>
                    {searchResults.matches.length === 0 ? (
                        <p className="text-muted-foreground">{c.noResults}</p>
                    ) : (
                        <Card>
                            <CardContent className="p-0">
                                <div className="divide-y divide-border">
                                    {searchResults.matches.slice(0, 50).map((ayah) => (
                                        <div key={`${ayah.number}-${ayah.numberInSurah}`} className="p-4 flex flex-col gap-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-semibold">{ayah.surah.englishName} ({ayah.surah.number}:{ayah.numberInSurah})</p>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleJumpToSurah(ayah.surah.number)}
                                                >
                                                    {c.openSurah}
                                                </Button>
                                            </div>
                                            <p className="text-muted-foreground">{ayah.text}</p>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            )}

            <div className="max-w-3xl mx-auto">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    <div>
                        <Label htmlFor="language-select">{c.translationLanguage}</Label>
                        <Select
                            value={languageEdition}
                            onValueChange={(value) => setLanguageEdition(value as LanguageEdition)}
                        >
                            <SelectTrigger id="language-select">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="en.sahih">{c.english}</SelectItem>
                                <SelectItem value="de.aburida">{c.german}</SelectItem>
                                <SelectItem value="am.sadiq">{c.amharic}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                         <Label htmlFor="surah-filter">{c.filterSurahs}</Label>
                        <Input
                            id="surah-filter"
                            placeholder={c.filterPlaceholder}
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                ) : error ? (
                    <Alert variant="destructive">
                        <Terminal className="h-4 w-4" />
                        <AlertTitle>{c.errorTitle}</AlertTitle>
                        <AlertDescription>{error}</AlertDescription>
                    </Alert>
                ) : (
                    <Accordion type="single" collapsible value={openSurah} onValueChange={setOpenSurah} className="w-full">
                        {filteredSurahs.map(surah => (
                            <AccordionItem id={`surah-item-${surah.number}`} value={surah.number.toString()} key={surah.number}>
                                <AccordionTrigger className="text-lg hover:no-underline">
                                    <div className="flex items-center text-left">
                                        <span className="text-primary font-bold w-12 flex-shrink-0 text-right pr-4">{surah.number}.</span> 
                                        <div className="flex-1">
                                            <span>{surah.englishName}</span>
                                            <span className="text-sm text-muted-foreground font-normal block">{surah.englishNameTranslation}</span>
                                        </div>
                                    </div>
                                    <span className="text-2xl font-quranic ml-4">{surah.name}</span>
                                </AccordionTrigger>
                                <AccordionContent>
                                    <SurahDetailContent surah={surah} languageEdition={languageEdition} c={c}/>
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                )}
            </div>
        </div>
    )
}
