"use client";

import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import {
  TOTAL_MUSHAF_PAGES,
  MUSHAF_JUZ_LIST,
  MUSHAF_SURAHS,
  MUSHAF_RECITERS,
  MUSHAF_TRANSLATION_EDITIONS,
  MUSHAF_EDITIONS,
  getMushafEditionById,
  getReciterById,
  getTranslationEditionById,
  getAyahAudioUrl,
  getFallbackAyahAudioUrl,
  getJuzForPage,
  getSurahForPage,
  getMushafPageImageUrls,
  preloadMushafPageImages,
  fetchMushafPage,
  fetchPageTranslations,
  prefetchAdjacentMushafPages,
  loadMushafBookmarks,
  saveMushafBookmarks,
  loadMushafLastRead,
  saveMushafLastRead,
  loadMushafPrefs,
  saveMushafPrefs,
  loadPinnedSurahs,
  savePinnedSurahs,
  DEFAULT_MUSHAF_PREFS,
  type MushafPageData,
  type MushafAyah,
  type MushafBookmark,
  type MushafLastRead,
  type MushafPrefs,
  type MushafPaperTheme,
  type MushafPageTransition,
} from "@/lib/mushaf-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  ArrowLeft,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Search,
  Loader2,
  Trash2,
  Copy,
  Repeat,
  Sun,
  Moon,
  ScrollText,
  SlidersHorizontal,
  RotateCcw,
  Heart,
  Pin,
  PinOff,
  Languages,
  BellPlus,
  Sparkles,
  Check,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ViewMode = "library" | "reader";
type IndexTab = "surahs" | "juz" | "bookmarks";
type BookmarkFilter = "all" | "pinned" | "favorites";

const copy = {
  de: {
    title: "Mushaf",
    subtitle: "604 Seiten · König-Fahd-Ausgabe",
    surahPrefix: "Sure",
    juzPrefix: "Juz'",
    pageShort: "S.",
    tabSurahs: "114 Suren",
    tabJuz: "30 Juz",
    tabSaved: "Gespeichert",
    searchSurah: "Sure oder Nummer suchen...",
    searchLang: "Sprache suchen...",
    resume: "Weiterlesen",
    startNew: "Neu starten",
    lastRead: "Zuletzt gelesen",
    verses: "Verse",
    pinned: "Angepinnt",
    all: "Alle",
    favorites: "Favoriten",
    savedEmpty: "Noch keine Seiten oder Verse gespeichert.",
    play: "Anhören",
    pause: "Pause",
    save: "Merken",
    saved: "Gemerkt",
    fav: "Favorit",
    pin: "Pin",
    copy: "Kopieren",
    alarm: "Wecker",
    notePlaceholder: "Persönliche Notiz hinzufügen...",
    settings: "Optionen",
    edition: "Mushaf-Ausgabe (6 Editionen)",
    editionMadani: "Madani 1421H",
    editionTajweed: "Tajwid Farbig",
    editionMadaniShort: "Madani",
    editionTajweedShort: "Tajwid",
    paper: "Hintergrund & Papierfarbe",
    paperWhite: "Weiß",
    paperCream: "Mushaf",
    paperSepia: "Sepia",
    paperSlate: "Sanftgrau",
    paperNight: "Nacht",
    paperCharcoal: "Dunkelgrau",
    pageSizeLabel: "Seitengröße (Vollbild)",
    pageSizeFit: "85%",
    pageSizeWide: "95%",
    pageSizeFull: "100%",
    pageTurnLabel: "Umblätter-Animation",
    turnFlip: "Buchseite",
    turnSlide: "Weich gleiten",
    turnNone: "Normal",
    goToPage: "Seite öffnen",
    go: "Los",
    reciter: "Rezitator (Qari)",
    speed: "Tempo",
    repeat: "Wiederholung",
    studyView: "Studienansicht",
    reminder: "Erinnerung",
    index: "Inhaltsverzeichnis",
    pageVerses: "Verse & Übersetzung",
    translationLabel: "Übersetzung (32 Sprachen)",
    loadingPage: "Seite wird geladen...",
    loadingTranslation: "Übersetzung wird geladen...",
    errorTranslation: "Übersetzung momentan nicht verfügbar.",
    errorPage: "Mushaf-Seite konnte nicht geladen werden.",
    retry: "Erneut laden",
    savedToast: "Gespeichert.",
    removedToast: "Entfernt.",
    copiedToast: "Kopiert.",
    favAddedToast: "Zu Favoriten hinzugefügt.",
    favRemovedToast: "Aus Favoriten entfernt.",
    pinAddedToast: "Angepinnt.",
    pinRemovedToast: "Gelöst.",
    audioErrorToast: "Audio momentan nicht verfügbar.",
    noteSavedToast: "Notiz gespeichert.",
    meccan: "Mekkanisch",
    medinan: "Medinensisch",
  },
  en: {
    title: "Mushaf",
    subtitle: "604 Pages · King Fahd Edition",
    surahPrefix: "Surah",
    juzPrefix: "Juz'",
    pageShort: "p.",
    tabSurahs: "114 Surahs",
    tabJuz: "30 Juz",
    tabSaved: "Saved",
    searchSurah: "Search surah or number...",
    searchLang: "Search language...",
    resume: "Resume",
    startNew: "Start New",
    lastRead: "Continue Reading",
    verses: "Verses",
    pinned: "Pinned",
    all: "All",
    favorites: "Favorites",
    savedEmpty: "No saved pages or verses yet.",
    play: "Play",
    pause: "Pause",
    save: "Save",
    saved: "Saved",
    fav: "Favorite",
    pin: "Pin",
    copy: "Copy",
    alarm: "Alarm",
    notePlaceholder: "Add personal note...",
    settings: "Options",
    edition: "Mushaf Edition (6 Editions)",
    editionMadani: "Madani 1421H",
    editionTajweed: "Tajweed Color",
    editionMadaniShort: "Madani",
    editionTajweedShort: "Tajweed",
    paper: "Background & Paper Color",
    paperWhite: "White",
    paperCream: "Mushaf",
    paperSepia: "Sepia",
    paperSlate: "Soft Mist",
    paperNight: "Night",
    paperCharcoal: "Charcoal",
    pageSizeLabel: "Page Size (Full Screen)",
    pageSizeFit: "85%",
    pageSizeWide: "95%",
    pageSizeFull: "100%",
    pageTurnLabel: "Page-Turn Animation",
    turnFlip: "Book Flip",
    turnSlide: "Smooth Slide",
    turnNone: "Normal",
    goToPage: "Jump to Page",
    go: "Go",
    reciter: "Reciter (Qari)",
    speed: "Speed",
    repeat: "Repeat",
    studyView: "Study View",
    reminder: "Reminder",
    index: "Index",
    pageVerses: "Verses & Translation",
    translationLabel: "Translation (32 Languages)",
    loadingPage: "Loading page...",
    loadingTranslation: "Loading translation...",
    errorTranslation: "Translation currently unavailable.",
    errorPage: "Could not load Mushaf page.",
    retry: "Retry",
    savedToast: "Saved.",
    removedToast: "Removed.",
    copiedToast: "Copied.",
    favAddedToast: "Added to favorites.",
    favRemovedToast: "Removed from favorites.",
    pinAddedToast: "Pinned.",
    pinRemovedToast: "Unpinned.",
    audioErrorToast: "Audio currently unavailable.",
    noteSavedToast: "Note saved.",
    meccan: "Meccan",
    medinan: "Medinan",
  },
};

export function MushafReader() {
  const { language } = useLanguage();
  const t = copy[language];
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Navigation & View State
  const [viewMode, setViewMode] = useState<ViewMode>("library");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageData, setPageData] = useState<MushafPageData | null>(null);
  const [pageMetaLoading, setPageMetaLoading] = useState<boolean>(false);

  // Official Printed Page Image State (with seamless fallback chain)
  const [imgAttempt, setImgAttempt] = useState<number>(0);
  const [imgLoadedUrl, setImgLoadedUrl] = useState<string | null>(null);
  const [imgError, setImgError] = useState<boolean>(false);
  const [imgRetryKey, setImgRetryKey] = useState<number>(0);

  // HUD & Drawers
  const [hudVisible, setHudVisible] = useState<boolean>(false);
  const [indexOpen, setIndexOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [versesOpen, setVersesOpen] = useState<boolean>(false);

  // Library / Index Tabs & Search
  const [indexTab, setIndexTab] = useState<IndexTab>("surahs");
  const [surahSearch, setSurahSearch] = useState<string>("");
  const [bookmarkFilter, setBookmarkFilter] = useState<BookmarkFilter>("all");
  const [pageJumpInput, setPageJumpInput] = useState<string>("1");

  // Preferences, Bookmarks, Last Read, Pinned Surahs
  const [prefs, setPrefs] = useState<MushafPrefs>(DEFAULT_MUSHAF_PREFS);
  const [prefsLoaded, setPrefsLoaded] = useState<boolean>(false);
  const [bookmarks, setBookmarks] = useState<MushafBookmark[]>([]);
  const [lastRead, setLastRead] = useState<MushafLastRead | null>(null);
  const [pinnedSurahs, setPinnedSurahs] = useState<number[]>([]);

  // Page Verses & 32-Language Translation Sheet State
  const [pageTranslations, setPageTranslations] = useState<Record<number, string>>({});
  const [translationLoading, setTranslationLoading] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<boolean>(false);
  const [langSearch, setLangSearch] = useState<string>("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState<string>("");

  // Audio Recitation State
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const [activeAyahIndex, setActiveAyahIndex] = useState<number>(-1);
  const repeatCounterRef = useRef<number>(0);
  const autoPlayNextPageRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const prefsRef = useRef<MushafPrefs>(prefs);
  const pageDataRef = useRef<MushafPageData | null>(pageData);

  // Smooth Touch Swipe State
  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);
  const touchStartTimeRef = useRef<number>(0);
  const touchAxisRef = useRef<"none" | "horizontal" | "vertical">("none");
  const swipedRef = useRef<boolean>(false);
  const [dragX, setDragX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Smooth Dual-Layer Page-Turn Transition State
  const [turnAnim, setTurnAnim] = useState<{
    fromPage: number;
    fromUrl: string;
    dir: "next" | "prev";
    id: number;
  } | null>(null);
  const turnTimerRef = useRef<number | null>(null);
  const turnIdRef = useRef<number>(0);

  // Keep refs synced
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);
  useEffect(() => {
    pageDataRef.current = pageData;
  }, [pageData]);

  // Hide global AppHeader, MobileBottomNav, and Footer whenever full-screen reader is open
  useEffect(() => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    if (viewMode === "reader") {
      root.dataset.mushafReader = "open";
    } else {
      delete root.dataset.mushafReader;
    }
    return () => {
      delete root.dataset.mushafReader;
    };
  }, [viewMode]);

  // Hydrate persisted preferences, bookmarks, lastRead, pinned surahs & deep links
  useEffect(() => {
    const loadedPrefs = { ...loadMushafPrefs() };
    // Respect user's UI language & theme on very first visit if they haven't customized Mushaf yet
    const hasSavedPrefs =
      typeof window !== "undefined" &&
      Boolean(localStorage.getItem("nejat_mushaf_prefs_v1"));
    if (!hasSavedPrefs) {
      if (language === "en") {
        loadedPrefs.translationEdition = "en.sahih";
      }
      if (typeof window !== "undefined") {
        const storedTheme = localStorage.getItem("nejat-digital-theme");
        loadedPrefs.paperTheme = storedTheme === "light" ? "cream" : "night";
      }
    }
    setPrefs(loadedPrefs);
    setPrefsLoaded(true);
    setBookmarks(loadMushafBookmarks());
    setLastRead(loadMushafLastRead());
    setPinnedSurahs(loadPinnedSurahs());

    const pageParam = searchParams.get("page");
    const surahParam = searchParams.get("surah");
    const juzParam = searchParams.get("juz");

    if (pageParam) {
      const p = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Number(pageParam) || 1));
      setCurrentPage(p);
      setPageJumpInput(String(p));
      setViewMode("reader");
    } else if (surahParam) {
      const sNum = Math.min(114, Math.max(1, Number(surahParam) || 1));
      const surah = MUSHAF_SURAHS[sNum - 1];
      if (surah) {
        setCurrentPage(surah.startPage);
        setPageJumpInput(String(surah.startPage));
        setViewMode("reader");
      }
    } else if (juzParam) {
      const jNum = Math.min(30, Math.max(1, Number(juzParam) || 1));
      const juz = MUSHAF_JUZ_LIST[jNum - 1];
      if (juz) {
        setCurrentPage(juz.startPage);
        setPageJumpInput(String(juz.startPage));
        setViewMode("reader");
      }
    }
  }, [searchParams, language]);

  // Persist prefs changes
  const updatePrefs = useCallback((patch: Partial<MushafPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMushafPrefs(next);
      return next;
    });
  }, []);

  // Derived page metadata (instant synchronous fallback even while API data loads!)
  const syncSurah = useMemo(() => getSurahForPage(currentPage), [currentPage]);
  const syncJuz = useMemo(() => getJuzForPage(currentPage), [currentPage]);
  const activeSurahLatin = pageData?.primarySurah.englishName || syncSurah.latinName;
  const activeSurahArabic = pageData?.primarySurah.name || syncSurah.arabicName;
  const activeSurahNumber = pageData?.primarySurah.number || syncSurah.number;
  const activeJuzNumber = pageData?.juz || syncJuz.juz;
  const isDarkPaper =
    prefs.paperTheme === "night" || prefs.paperTheme === "charcoal";
  const isNight = isDarkPaper;
  const currentEdition = useMemo(
    () => getMushafEditionById(prefs.mushafStyle),
    [prefs.mushafStyle]
  );
  const currentReciter = useMemo(() => getReciterById(prefs.reciterId), [prefs.reciterId]);
  const currentTranslationEdition = useMemo(
    () => getTranslationEditionById(prefs.translationEdition),
    [prefs.translationEdition]
  );

  // Official printed page image URLs across 6 verified 604-page editions
  const imageUrls = useMemo(
    () => getMushafPageImageUrls(currentPage, prefs.mushafStyle, isNight),
    [currentPage, prefs.mushafStyle, isNight]
  );
  const activeImageUrl = imageUrls[Math.min(imgAttempt, imageUrls.length - 1)];

  // Reset image attempt when page/style/theme changes & preload ±2 neighbors
  useEffect(() => {
    setImgAttempt(0);
    setImgError(false);
    if (viewMode === "reader") {
      preloadMushafPageImages(currentPage, prefs.mushafStyle, isNight);
      prefetchAdjacentMushafPages(currentPage);
    }
  }, [currentPage, prefs.mushafStyle, isNight, viewMode, imgRetryKey]);

  // Load page ayah metadata in background (for audio, bookmarks, and Verses & Translation drawer)
  useEffect(() => {
    if (viewMode !== "reader") return;
    let cancelled = false;
    setPageMetaLoading(true);
    setPageJumpInput(String(currentPage));

    fetchMushafPage(currentPage)
      .then((data) => {
        if (cancelled) return;
        setPageData(data);
        setPageMetaLoading(false);

        const nextLastRead: MushafLastRead = {
          page: data.pageNumber,
          juz: data.juz,
          surahNumber: data.primarySurah.number,
          surahLatin: data.primarySurah.englishName,
          surahArabic: data.primarySurah.name,
          ayahNumberInSurah: data.ayahs[0]?.numberInSurah,
          updatedAtIso: new Date().toISOString(),
        };
        setLastRead(nextLastRead);
        saveMushafLastRead(nextLastRead);
      })
      .catch(() => {
        if (cancelled) return;
        setPageMetaLoading(false);
        // Still record lastRead synchronously from static 604-page map
        const fallbackLastRead: MushafLastRead = {
          page: currentPage,
          juz: syncJuz.juz,
          surahNumber: syncSurah.number,
          surahLatin: syncSurah.latinName,
          surahArabic: syncSurah.arabicName,
          updatedAtIso: new Date().toISOString(),
        };
        setLastRead(fallbackLastRead);
        saveMushafLastRead(fallbackLastRead);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, viewMode, syncJuz.juz, syncSurah.number, syncSurah.latinName, syncSurah.arabicName]);

  // Fetch full-page translations in 1 single request whenever the Verses sheet is open
  useEffect(() => {
    if (!versesOpen || viewMode !== "reader") return;
    let cancelled = false;
    setTranslationLoading(true);
    setTranslationError(false);

    fetchPageTranslations(currentPage, prefs.translationEdition)
      .then((map) => {
        if (cancelled) return;
        setPageTranslations(map);
        setTranslationLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setTranslationLoading(false);
        setTranslationError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [versesOpen, viewMode, currentPage, prefs.translationEdition]);

  // Stop audio helper
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setAudioLoading(false);
    setActiveAyahIndex(-1);
    repeatCounterRef.current = 0;
  }, []);

  // Play specific Ayah index on current page
  const playAyahAtIndex = useCallback(
    async (index: number, dataOverride?: MushafPageData) => {
      const targetData = dataOverride || pageDataRef.current;
      if (!targetData || index < 0 || index >= targetData.ayahs.length) {
        stopAudio();
        return;
      }

      const ayah = targetData.ayahs[index];
      const reciter = getReciterById(prefsRef.current.reciterId);
      const primaryUrl = getAyahAudioUrl(
        reciter,
        ayah.number,
        ayah.surah.number,
        ayah.numberInSurah
      );
      const fallbackUrl = getFallbackAyahAudioUrl(ayah.number);

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.playbackRate = prefsRef.current.playbackRate;

      setActiveAyahIndex(index);
      setAudioLoading(true);

      const tryPlay = async (url: string) => {
        audio.src = url;
        audio.playbackRate = prefsRef.current.playbackRate;
        await audio.play();
      };

      try {
        await tryPlay(primaryUrl);
        setIsPlaying(true);
        setAudioLoading(false);
      } catch {
        try {
          await tryPlay(fallbackUrl);
          setIsPlaying(true);
          setAudioLoading(false);
        } catch {
          setIsPlaying(false);
          setAudioLoading(false);
          toast({
            description: t.audioErrorToast,
            variant: "destructive",
          });
        }
      }
    },
    [stopAudio, toast, t.audioErrorToast]
  );

  // Audio ended listener -> repeat or advance to next Ayah / next Page automatically
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;

    const handleEnded = () => {
      const data = pageDataRef.current;
      if (!data) return;

      const repeatSetting = prefsRef.current.repeatCount;
      if (repeatSetting === 0) {
        // Infinite repeat of current Ayah
        void playAyahAtIndex(activeAyahIndex);
        return;
      }
      if (repeatSetting === 3 && repeatCounterRef.current < 2) {
        repeatCounterRef.current += 1;
        void playAyahAtIndex(activeAyahIndex);
        return;
      }
      repeatCounterRef.current = 0;

      const nextIdx = activeAyahIndex + 1;
      if (nextIdx < data.ayahs.length) {
        void playAyahAtIndex(nextIdx);
      } else if (data.pageNumber < TOTAL_MUSHAF_PAGES) {
        autoPlayNextPageRef.current = true;
        setCurrentPage(data.pageNumber + 1);
      } else {
        stopAudio();
      }
    };

    audio.addEventListener("ended", handleEnded);
    return () => {
      audio.removeEventListener("ended", handleEnded);
    };
  }, [activeAyahIndex, playAyahAtIndex, stopAudio]);

  // Auto-play first ayah when page turns automatically during continuous audio playback
  useEffect(() => {
    if (autoPlayNextPageRef.current && pageData && pageData.pageNumber === currentPage) {
      autoPlayNextPageRef.current = false;
      void playAyahAtIndex(0, pageData);
    }
  }, [pageData, currentPage, playAyahAtIndex]);

  // Update playback rate live
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = prefs.playbackRate;
    }
  }, [prefs.playbackRate]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // Smooth page transition helper (keeps outgoing page rendered during flip/slide)
  const triggerPageTurn = useCallback(
    (targetPage: number, dir: "next" | "prev") => {
      const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(targetPage)));
      if (clamped === currentPage) return;

      const mode = prefsRef.current.pageTransition;
      if (mode !== "none") {
        const fromUrl = getMushafPageImageUrls(
          currentPage,
          prefsRef.current.mushafStyle,
          prefsRef.current.paperTheme === "night" ||
            prefsRef.current.paperTheme === "charcoal"
        )[0];
        const nextId = ++turnIdRef.current;
        if (turnTimerRef.current) {
          window.clearTimeout(turnTimerRef.current);
        }
        setTurnAnim({ fromPage: currentPage, fromUrl, dir, id: nextId });
        const duration = mode === "flip" ? 390 : 310;
        turnTimerRef.current = window.setTimeout(() => {
          setTurnAnim((cur) => (cur?.id === nextId ? null : cur));
        }, duration);
      } else {
        setTurnAnim(null);
      }
      setCurrentPage(clamped);
    },
    [currentPage]
  );

  useEffect(() => {
    return () => {
      if (turnTimerRef.current) {
        window.clearTimeout(turnTimerRef.current);
      }
    };
  }, []);

  // Navigation helpers
  const openPage = useCallback(
    (pageNumber: number, keepAudio = false) => {
      const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(pageNumber)));
      if (!keepAudio) {
        stopAudio();
      }
      setTurnAnim(null);
      setCurrentPage(clamped);
      setViewMode("reader");
      setIndexOpen(false);
    },
    [stopAudio]
  );

  const goNextPage = useCallback(() => {
    if (currentPage < TOTAL_MUSHAF_PAGES) {
      stopAudio();
      triggerPageTurn(currentPage + 1, "next");
    }
  }, [currentPage, stopAudio, triggerPageTurn]);

  const goPrevPage = useCallback(() => {
    if (currentPage > 1) {
      stopAudio();
      triggerPageTurn(currentPage - 1, "prev");
    }
  }, [currentPage, stopAudio, triggerPageTurn]);

  const togglePlayPause = useCallback(async () => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    if (audioRef.current && activeAyahIndex >= 0 && audioRef.current.src) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch {
        // Fall through to fresh play
      }
    }
    if (pageData && pageData.ayahs.length > 0) {
      repeatCounterRef.current = 0;
      void playAyahAtIndex(activeAyahIndex >= 0 ? activeAyahIndex : 0, pageData);
    } else {
      try {
        const fetched = await fetchMushafPage(currentPage);
        setPageData(fetched);
        repeatCounterRef.current = 0;
        void playAyahAtIndex(0, fetched);
      } catch {
        toast({ description: t.audioErrorToast, variant: "destructive" });
      }
    }
  }, [isPlaying, activeAyahIndex, pageData, currentPage, playAyahAtIndex, toast, t.audioErrorToast]);

  // Keyboard shortcuts in Reader view
  useEffect(() => {
    if (viewMode !== "reader") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (indexOpen || settingsOpen || versesOpen) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goNextPage();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goPrevPage();
      } else if (e.key === " ") {
        e.preventDefault();
        void togglePlayPause();
      } else if (e.key === "Escape") {
        setHudVisible((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, indexOpen, settingsOpen, versesOpen, goNextPage, goPrevPage, togglePlayPause]);

  // Touch Swipe handlers (authentic RTL book: swipe right -> next page, swipe left -> prev page)
  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    touchStartTimeRef.current = Date.now();
    touchAxisRef.current = "none";
    swipedRef.current = false;
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;

    if (touchAxisRef.current === "none") {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        touchAxisRef.current = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
      }
    }

    if (touchAxisRef.current === "horizontal") {
      const clampedDx = Math.max(-130, Math.min(130, dx * 0.65));
      setDragX(clampedDx);
    }
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      setIsDragging(false);
      const changed = e.changedTouches[0];
      if (!changed || touchAxisRef.current !== "horizontal") {
        setDragX(0);
        return;
      }
      const dx = changed.clientX - touchStartXRef.current;
      const elapsed = Math.max(1, Date.now() - touchStartTimeRef.current);
      const velocity = Math.abs(dx) / elapsed;
      const triggered = Math.abs(dx) >= 38 || (Math.abs(dx) >= 20 && velocity >= 0.35);

      if (triggered) {
        swipedRef.current = true;
        if (dx > 0) {
          // Swipe right -> Next page (authentic RTL Mushaf)
          goNextPage();
        } else {
          // Swipe left -> Previous page
          goPrevPage();
        }
      }
      setDragX(0);
    },
    [goNextPage, goPrevPage]
  );

  // Page & Ayah Bookmark helpers
  const isCurrentPageBookmarked = useMemo(
    () => bookmarks.some((b) => b.page === currentPage && b.ayahNumberInSurah === 0),
    [bookmarks, currentPage]
  );

  const toggleCurrentPageBookmark = useCallback(() => {
    const existing = bookmarks.find(
      (b) => b.page === currentPage && b.ayahNumberInSurah === 0
    );
    if (existing) {
      const next = bookmarks.filter((b) => b.id !== existing.id);
      setBookmarks(next);
      saveMushafBookmarks(next);
      toast({ description: t.removedToast });
      return;
    }

    const firstAyah = pageData?.ayahs[0];
    const newBookmark: MushafBookmark = {
      id: `page-${currentPage}-${Date.now()}`,
      page: currentPage,
      juz: activeJuzNumber,
      surahNumber: activeSurahNumber,
      surahArabic: activeSurahArabic,
      surahLatin: activeSurahLatin,
      ayahNumberInSurah: 0,
      globalAyahNumber: firstAyah?.number || 0,
      snippetArabic: firstAyah?.text.slice(0, 72) || activeSurahArabic,
      note: "",
      createdAtIso: new Date().toISOString(),
    };
    const next = [newBookmark, ...bookmarks];
    setBookmarks(next);
    saveMushafBookmarks(next);
    toast({ description: t.savedToast });
  }, [
    bookmarks,
    currentPage,
    pageData,
    activeJuzNumber,
    activeSurahNumber,
    activeSurahArabic,
    activeSurahLatin,
    toast,
    t.removedToast,
    t.savedToast,
  ]);

  const getAyahBookmark = useCallback(
    (globalAyahNumber: number) =>
      bookmarks.find((b) => b.globalAyahNumber === globalAyahNumber && b.ayahNumberInSurah > 0),
    [bookmarks]
  );

  const upsertAyahBookmark = useCallback(
    (
      ayah: MushafAyah,
      updater: (existing: MushafBookmark | undefined) => MushafBookmark | null
    ) => {
      const existing = bookmarks.find(
        (b) => b.globalAyahNumber === ayah.number && b.ayahNumberInSurah > 0
      );
      const updated = updater(existing);
      let next: MushafBookmark[];
      if (updated === null) {
        next = existing ? bookmarks.filter((b) => b.id !== existing.id) : bookmarks;
      } else if (existing) {
        next = bookmarks.map((b) => (b.id === existing.id ? updated : b));
      } else {
        next = [updated, ...bookmarks];
      }
      setBookmarks(next);
      saveMushafBookmarks(next);
    },
    [bookmarks]
  );

  const createBaseAyahBookmark = useCallback(
    (ayah: MushafAyah): MushafBookmark => ({
      id: `ayah-${ayah.number}-${Date.now()}`,
      page: ayah.page,
      juz: ayah.juz,
      surahNumber: ayah.surah.number,
      surahArabic: ayah.surah.name,
      surahLatin: ayah.surah.englishName,
      ayahNumberInSurah: ayah.numberInSurah,
      globalAyahNumber: ayah.number,
      snippetArabic: ayah.text,
      note: "",
      createdAtIso: new Date().toISOString(),
      savedTranslationText: pageTranslations[ayah.number],
      savedTranslationEdition: currentTranslationEdition.id,
    }),
    [pageTranslations, currentTranslationEdition.id]
  );

  const toggleAyahSaved = useCallback(
    (ayah: MushafAyah) => {
      const existing = getAyahBookmark(ayah.number);
      if (existing) {
        upsertAyahBookmark(ayah, () => null);
        toast({ description: t.removedToast });
      } else {
        upsertAyahBookmark(ayah, () => createBaseAyahBookmark(ayah));
        toast({ description: t.savedToast });
      }
    },
    [getAyahBookmark, upsertAyahBookmark, createBaseAyahBookmark, toast, t.removedToast, t.savedToast]
  );

  const toggleAyahFavorite = useCallback(
    (ayah: MushafAyah) => {
      const existing = getAyahBookmark(ayah.number);
      const nextFav = !existing?.isFavorite;
      upsertAyahBookmark(ayah, (prev) => ({
        ...(prev || createBaseAyahBookmark(ayah)),
        isFavorite: nextFav,
      }));
      toast({ description: nextFav ? t.favAddedToast : t.favRemovedToast });
    },
    [getAyahBookmark, upsertAyahBookmark, createBaseAyahBookmark, toast, t.favAddedToast, t.favRemovedToast]
  );

  const toggleAyahPin = useCallback(
    (ayah: MushafAyah) => {
      const existing = getAyahBookmark(ayah.number);
      const nextPin = !existing?.isPinned;
      upsertAyahBookmark(ayah, (prev) => ({
        ...(prev || createBaseAyahBookmark(ayah)),
        isPinned: nextPin,
      }));
      toast({ description: nextPin ? t.pinAddedToast : t.pinRemovedToast });
    },
    [getAyahBookmark, upsertAyahBookmark, createBaseAyahBookmark, toast, t.pinAddedToast, t.pinRemovedToast]
  );

  const saveAyahNote = useCallback(
    (ayah: MushafAyah, note: string) => {
      upsertAyahBookmark(ayah, (prev) => ({
        ...(prev || createBaseAyahBookmark(ayah)),
        note: note.trim(),
      }));
      setEditingNoteId(null);
      setNoteDraft("");
      toast({ description: t.noteSavedToast });
    },
    [upsertAyahBookmark, createBaseAyahBookmark, toast, t.noteSavedToast]
  );

  const copyAyahText = useCallback(
    async (ayah: MushafAyah) => {
      const tr = pageTranslations[ayah.number];
      const text = tr
        ? `${ayah.text}\n\n${tr}\n— ${ayah.surah.englishName} (${ayah.surah.number}:${ayah.numberInSurah})`
        : `${ayah.text}\n— ${ayah.surah.englishName} (${ayah.surah.number}:${ayah.numberInSurah})`;
      try {
        await navigator.clipboard.writeText(text);
        toast({ description: t.copiedToast });
      } catch {
        // Ignore clipboard permission errors
      }
    },
    [pageTranslations, toast, t.copiedToast]
  );

  const togglePinnedSurah = useCallback(
    (surahNumber: number, e: React.MouseEvent) => {
      e.stopPropagation();
      const exists = pinnedSurahs.includes(surahNumber);
      const next = exists
        ? pinnedSurahs.filter((n) => n !== surahNumber)
        : [surahNumber, ...pinnedSurahs];
      setPinnedSurahs(next);
      savePinnedSurahs(next);
      toast({ description: exists ? t.pinRemovedToast : t.pinAddedToast });
    },
    [pinnedSurahs, toast, t.pinAddedToast, t.pinRemovedToast]
  );

  const deleteBookmark = useCallback(
    (id: string) => {
      const next = bookmarks.filter((b) => b.id !== id);
      setBookmarks(next);
      saveMushafBookmarks(next);
      toast({ description: t.removedToast });
    },
    [bookmarks, toast, t.removedToast]
  );

  // Filtered lists
  const filteredSurahs = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    const list = q
      ? MUSHAF_SURAHS.filter(
          (s) =>
            s.latinName.toLowerCase().includes(q) ||
            s.arabicName.includes(q) ||
            String(s.number) === q
        )
      : MUSHAF_SURAHS;
    return [...list].sort((a, b) => {
      const aPin = pinnedSurahs.includes(a.number) ? 0 : 1;
      const bPin = pinnedSurahs.includes(b.number) ? 0 : 1;
      if (aPin !== bPin) return aPin - bPin;
      return a.number - b.number;
    });
  }, [surahSearch, pinnedSurahs]);

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter((b) => {
      if (bookmarkFilter === "favorites") return Boolean(b.isFavorite);
      if (bookmarkFilter === "pinned") return Boolean(b.isPinned);
      return true;
    });
  }, [bookmarks, bookmarkFilter]);

  const filteredLanguages = useMemo(() => {
    const q = langSearch.trim().toLowerCase();
    if (!q) return MUSHAF_TRANSLATION_EDITIONS;
    return MUSHAF_TRANSLATION_EDITIONS.filter(
      (ed) =>
        ed.labelDe.toLowerCase().includes(q) ||
        ed.labelEn.toLowerCase().includes(q) ||
        ed.languageNative.toLowerCase().includes(q) ||
        ed.translator.toLowerCase().includes(q)
    );
  }, [langSearch]);

  const activeAyah =
    activeAyahIndex >= 0 && pageData?.ayahs[activeAyahIndex]
      ? pageData.ayahs[activeAyahIndex]
      : null;

  // High-contrast readable theme tokens across all 6 paper colors
  const themeTokens: Record<
    MushafPaperTheme,
    {
      desk: string;
      page: string;
      hud: string;
      metaText: string;
      cardBorder: string;
      swatch: string;
      swatchText: string;
    }
  > = {
    white: {
      desk: "bg-[#ECEDF0] text-[#14171A]",
      page: "bg-[#FFFFFF] text-[#14171A]",
      hud: "bg-white/95 border-zinc-200 text-zinc-900",
      metaText: "text-zinc-600",
      cardBorder:
        "sm:border-zinc-200/90 sm:shadow-[0_20px_60px_rgba(0,0,0,0.10),6px_0_0_-2px_#F7F7F8,7px_0_0_-2px_#E2E4E8]",
      swatch: "bg-[#FFFFFF] border-zinc-300",
      swatchText: "text-zinc-900",
    },
    cream: {
      desk: "bg-[#E8DFCB] text-[#1E1A14]",
      page: "bg-[#FCF7EA] text-[#1E1A14]",
      hud: "bg-[#FBF6E9]/95 border-[#DFD4BC] text-[#1E1A14]",
      metaText: "text-[#6B5A3E]",
      cardBorder:
        "sm:border-[#D7C9AE] sm:shadow-[0_20px_60px_rgba(58,42,16,0.18),6px_0_0_-2px_#F2E9D5,7px_0_0_-2px_#D7C9AE]",
      swatch: "bg-[#FCF7EA] border-[#D7C9AE]",
      swatchText: "text-[#2A2216]",
    },
    sepia: {
      desk: "bg-[#DFD1B8] text-[#261D11]",
      page: "bg-[#F2E5CB] text-[#261D11]",
      hud: "bg-[#EDE0C4]/95 border-[#CEBEA0] text-[#261D11]",
      metaText: "text-[#5C4931]",
      cardBorder:
        "sm:border-[#CBB998] sm:shadow-[0_20px_60px_rgba(62,42,14,0.20),6px_0_0_-2px_#E5D5B5,7px_0_0_-2px_#CBB998]",
      swatch: "bg-[#F2E5CB] border-[#CBB998]",
      swatchText: "text-[#261D11]",
    },
    slate: {
      desk: "bg-[#D5DDE3] text-[#16202A]",
      page: "bg-[#E9EFF3] text-[#16202A]",
      hud: "bg-[#E4EBF0]/95 border-[#C4D0DA] text-[#16202A]",
      metaText: "text-[#425566]",
      cardBorder:
        "sm:border-[#BCCAD5] sm:shadow-[0_20px_60px_rgba(15,28,42,0.16),6px_0_0_-2px_#DDE5EC,7px_0_0_-2px_#BCCAD5]",
      swatch: "bg-[#E9EFF3] border-[#B4C3CE]",
      swatchText: "text-[#16202A]",
    },
    night: {
      desk: "bg-[#07080B] text-[#E8E4DA]",
      page: "bg-[#111317] text-[#EDE7D9]",
      hud: "bg-[#111317]/95 border-white/10 text-[#EDE7D9]",
      metaText: "text-[#C7BFA9]",
      cardBorder:
        "sm:border-white/10 sm:shadow-[0_24px_70px_rgba(0,0,0,0.75)]",
      swatch: "bg-[#111317] border-zinc-700",
      swatchText: "text-[#EDE7D9]",
    },
    charcoal: {
      desk: "bg-[#15181E] text-[#ECE7DB]",
      page: "bg-[#20242D] text-[#EFEAE0]",
      hud: "bg-[#1C2028]/95 border-white/10 text-[#EFEAE0]",
      metaText: "text-[#C9C2B2]",
      cardBorder:
        "sm:border-white/10 sm:shadow-[0_24px_65px_rgba(0,0,0,0.55)]",
      swatch: "bg-[#20242D] border-zinc-600",
      swatchText: "text-[#EFEAE0]",
    },
  };

  const activeThemeTokens = themeTokens[prefs.paperTheme] || themeTokens.night;
  const deskBgClass = activeThemeTokens.desk;
  const pageCardBgClass = activeThemeTokens.page;
  const hudBarClass = activeThemeTokens.hud;

  // Reusable Index content (used both in Library view and Reader Index drawer)
  const renderIndexTabsContent = (inDrawer: boolean) => (
    <div className={cn("flex flex-col", inDrawer ? "h-full min-h-0" : "")}>
      {/* Segmented Tabs */}
      <div className="grid grid-cols-3 rounded-xl bg-muted/70 p-1 gap-1 shrink-0">
        {(
          [
            { id: "surahs", label: t.tabSurahs },
            { id: "juz", label: t.tabJuz },
            {
              id: "bookmarks",
              label:
                bookmarks.length > 0
                  ? `${t.tabSaved} (${bookmarks.length})`
                  : t.tabSaved,
            },
          ] as { id: IndexTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setIndexTab(tab.id)}
            className={cn(
              "rounded-lg py-2 px-2 text-xs sm:text-sm font-medium transition-all",
              indexTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: 114 Surahs */}
      {indexTab === "surahs" && (
        <div
          className={cn(
            "mt-3 flex flex-col gap-2.5",
            inDrawer ? "flex-1 min-h-0" : ""
          )}
        >
          <div className="relative shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={surahSearch}
              onChange={(e) => setSurahSearch(e.target.value)}
              placeholder={t.searchSurah}
              className="pl-9 h-10 rounded-xl bg-card"
            />
          </div>

          <div
            className={cn(
              "divide-y divide-border/60 rounded-2xl border border-border/70 bg-card overflow-hidden",
              inDrawer ? "flex-1 overflow-y-auto" : ""
            )}
          >
            {filteredSurahs.map((surah) => {
              const isPinned = pinnedSurahs.includes(surah.number);
              const isCurrent = viewMode === "reader" && activeSurahNumber === surah.number;
              return (
                <div
                  key={surah.number}
                  role="button"
                  tabIndex={0}
                  onClick={() => openPage(surah.startPage)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openPage(surah.startPage);
                    }
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors cursor-pointer hover:bg-emerald-500/[0.06] active:bg-emerald-500/10",
                    isCurrent && "bg-emerald-500/10"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        "h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-xs font-semibold border transition-colors",
                        isCurrent
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                      )}
                    >
                      {surah.number}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm text-foreground truncate">
                          {surah.latinName}
                        </span>
                        {isPinned && (
                          <Pin className="h-3 w-3 shrink-0 text-amber-500 fill-amber-500" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground truncate">
                        {surah.ayahCount} {t.verses} ·{" "}
                        {surah.revelation === "Meccan" ? t.meccan : t.medinan} ·{" "}
                        {t.pageShort} {surah.startPage}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      dir="rtl"
                      className="font-arabic text-lg sm:text-xl text-foreground/90 leading-none"
                    >
                      {surah.arabicName}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => togglePinnedSurah(surah.number, e)}
                      aria-label={t.pin}
                      className={cn(
                        "p-1.5 rounded-lg transition-colors",
                        isPinned
                          ? "text-amber-500 hover:bg-amber-500/10"
                          : "text-muted-foreground/50 hover:text-foreground hover:bg-muted"
                      )}
                    >
                      {isPinned ? (
                        <PinOff className="h-3.5 w-3.5" />
                      ) : (
                        <Pin className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: 30 Juz */}
      {indexTab === "juz" && (
        <div
          className={cn(
            "mt-3 grid grid-cols-1 gap-2",
            !inDrawer && "sm:grid-cols-2",
            inDrawer && "flex-1 overflow-y-auto pr-0.5"
          )}
        >
          {MUSHAF_JUZ_LIST.map((item) => {
            const isCurrent = viewMode === "reader" && activeJuzNumber === item.juz;
            return (
              <button
                key={item.juz}
                type="button"
                onClick={() => openPage(item.startPage)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-3.5 text-left transition-all hover:border-emerald-500/40 hover:bg-emerald-500/[0.04]",
                  isCurrent && "border-emerald-600/60 bg-emerald-500/10"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={cn(
                      "h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-xs font-semibold",
                      isCurrent
                        ? "bg-emerald-600 text-white"
                        : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    )}
                  >
                    {item.juz}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-foreground truncate">
                      {t.juzPrefix} {item.juz} · {item.name}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {language === "de" ? item.rangeDe : item.rangeEn}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div dir="rtl" className="font-arabic text-base text-foreground/90">
                    {item.arabic}
                  </div>
                  <div className="text-[11px] font-medium text-muted-foreground">
                    {t.pageShort} {item.startPage}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab 3: Saved Bookmarks */}
      {indexTab === "bookmarks" && (
        <div
          className={cn(
            "mt-3 flex flex-col gap-2.5",
            inDrawer ? "flex-1 min-h-0" : ""
          )}
        >
          <div className="flex items-center gap-1.5 shrink-0">
            {(
              [
                { id: "all", label: t.all },
                { id: "pinned", label: t.pinned },
                { id: "favorites", label: t.favorites },
              ] as { id: BookmarkFilter; label: string }[]
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookmarkFilter(f.id)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors",
                  bookmarkFilter === f.id
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredBookmarks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              {t.savedEmpty}
            </div>
          ) : (
            <div
              className={cn(
                "flex flex-col gap-2",
                inDrawer ? "flex-1 overflow-y-auto pr-0.5" : ""
              )}
            >
              {filteredBookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className="rounded-2xl border border-border/70 bg-card p-3.5 transition-colors hover:border-emerald-500/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => openPage(bm.page)}
                      className="text-left min-w-0 flex-1"
                    >
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-sm text-foreground">
                          {bm.surahLatin}
                          {bm.ayahNumberInSurah > 0
                            ? ` ${bm.surahNumber}:${bm.ayahNumberInSurah}`
                            : ""}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          · {t.pageShort} {bm.page} · {t.juzPrefix} {bm.juz}
                        </span>
                        {bm.isFavorite && (
                          <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
                        )}
                        {bm.isPinned && (
                          <Pin className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                        )}
                      </div>
                      {bm.snippetArabic && (
                        <p
                          dir="rtl"
                          className="mt-1.5 font-arabic text-base text-foreground/90 line-clamp-2"
                        >
                          {bm.snippetArabic}
                        </p>
                      )}
                      {bm.savedTranslationText && (
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {bm.savedTranslationText}
                        </p>
                      )}
                      {bm.note && (
                        <p className="mt-1.5 rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-foreground">
                          {bm.note}
                        </p>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBookmark(bm.id)}
                      aria-label="Delete"
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  // ============================================================================
  // VIEW 1: LIBRARY LANDING (Clean, Modern 114-Surah / 30-Juz / Saved Directory)
  // ============================================================================
  if (viewMode === "library") {
    const progressPct = lastRead
      ? Math.max(1, Math.round((lastRead.page / TOTAL_MUSHAF_PAGES) * 100))
      : 0;

    return (
      <div className="mx-auto w-full max-w-3xl px-3 sm:px-6 pt-3 pb-24">
        {/* Clean Modern Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-tight">
                {t.title}
              </h1>
              <p className="text-xs text-muted-foreground">{t.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Edition quick selector in library (cycles through all 6 verified editions) */}
            <button
              type="button"
              onClick={() => {
                const idx = MUSHAF_EDITIONS.findIndex((e) => e.id === prefs.mushafStyle);
                const next = MUSHAF_EDITIONS[(idx + 1) % MUSHAF_EDITIONS.length];
                updatePrefs({ mushafStyle: next.id });
              }}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-foreground hover:border-emerald-500/50 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              {language === "de" ? currentEdition.labelDe : currentEdition.labelEn}
            </button>

            <Button asChild variant="outline" size="sm" className="rounded-xl h-9">
              <Link href="/quran">
                <ScrollText className="h-4 w-4 mr-1.5" />
                {t.studyView}
              </Link>
            </Button>
          </div>
        </div>

        {/* Last Read Hero Card (Resume / Start New) */}
        {lastRead ? (
          <div className="mb-5 relative overflow-hidden rounded-2xl border border-emerald-600/25 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-4 sm:p-5 shadow-md">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-emerald-200/90">
                  {t.lastRead}
                </span>
                <div className="mt-1 flex items-baseline gap-2.5 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-bold truncate">
                    {lastRead.surahLatin}
                  </h2>
                  <span
                    dir="rtl"
                    className="font-arabic text-xl text-amber-200/95 leading-none"
                  >
                    {lastRead.surahArabic}
                  </span>
                </div>
                <p className="mt-1 text-xs text-emerald-100/80">
                  {t.pageShort} {lastRead.page} / {TOTAL_MUSHAF_PAGES} · {t.juzPrefix}{" "}
                  {lastRead.juz} · {progressPct}%
                </p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center text-sm font-bold text-amber-200 shrink-0">
                {lastRead.page}
              </div>
            </div>

            {/* Subtle Khatm progress bar */}
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-amber-300 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              <Button
                onClick={() => openPage(lastRead.page)}
                size="sm"
                className="rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-semibold h-9 px-4"
              >
                <BookOpen className="h-4 w-4 mr-1.5" />
                {t.resume}
              </Button>
              <Button
                onClick={() => openPage(1)}
                size="sm"
                variant="ghost"
                className="rounded-xl text-white/90 hover:text-white hover:bg-white/15 h-9 px-3.5"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                {t.startNew}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mb-5 rounded-2xl border border-emerald-600/20 bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-4 sm:p-5 shadow-md flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Al-Fatihah · {t.pageShort} 1</h2>
              <p className="text-xs text-emerald-100/80 mt-0.5">{t.subtitle}</p>
            </div>
            <Button
              onClick={() => openPage(1)}
              size="sm"
              className="rounded-xl bg-white text-emerald-950 hover:bg-emerald-50 font-semibold h-9 px-4 shrink-0"
            >
              <BookOpen className="h-4 w-4 mr-1.5" />
              {t.startNew}
            </Button>
          </div>
        )}

        {/* 114 Surahs / 30 Juz / Saved Directory */}
        {renderIndexTabsContent(false)}
      </div>
    );
  }

  // ============================================================================
  // VIEW 2: IMMERSIVE OFFICIAL PRINTED BOOK READER (6 Editions · 6 Paper Themes)
  // ============================================================================
  const showBottomAudioBar = hudVisible || isPlaying || audioLoading;
  const usingTajweedImage =
    prefs.mushafStyle === "tajweed" && imgAttempt === 0;
  const pageZoom = Math.min(100, Math.max(75, prefs.pageZoom || 96));
  const isFullEdge = pageZoom >= 98;
  const pageImgFilterClass = usingTajweedImage
    ? isNight
      ? "mix-blend-lighten"
      : prefs.paperTheme !== "white"
        ? "mix-blend-multiply"
        : ""
    : isNight
      ? "invert-[0.92] sepia-[0.06] brightness-105 contrast-105"
      : prefs.paperTheme !== "white"
        ? "mix-blend-multiply"
        : "";

  const inAnimClass =
    turnAnim && prefs.pageTransition !== "none"
      ? prefs.pageTransition === "flip"
        ? turnAnim.dir === "next"
          ? "mushaf-flip-in-next"
          : "mushaf-flip-in-prev"
        : turnAnim.dir === "next"
          ? "mushaf-slide-in-next"
          : "mushaf-slide-in-prev"
      : "";

  const outAnimClass =
    turnAnim && prefs.pageTransition !== "none"
      ? prefs.pageTransition === "flip"
        ? turnAnim.dir === "next"
          ? "mushaf-flip-out-next"
          : "mushaf-flip-out-prev"
        : turnAnim.dir === "next"
          ? "mushaf-slide-out-next"
          : "mushaf-slide-out-prev"
      : "";

  const desktopPadClass = isFullEdge ? "sm:px-2 sm:py-1" : "sm:px-5 sm:py-2.5";
  const imageInnerPad =
    pageZoom >= 99 ? 0 : pageZoom >= 94 ? 4 : Math.round(((100 - pageZoom) / 25) * 28);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[45] h-[100dvh] w-screen overflow-hidden flex flex-col select-none transition-colors duration-200 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
        deskBgClass
      )}
    >
      {/* COLLAPSIBLE NON-OVERLAPPING TOP BAR (Revealed on tap) */}
      <header
        className={cn(
          "shrink-0 w-full border-b transition-all duration-200 overflow-hidden z-20",
          hudBarClass,
          hudVisible ? "h-14 opacity-100" : "h-0 opacity-0 border-b-0 pointer-events-none"
        )}
      >
        <div className="mx-auto max-w-4xl h-14 px-2 sm:px-4 flex items-center justify-between gap-1.5">
          {/* Left: Back to 114-Surah Directory */}
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setViewMode("library");
            }}
            aria-label="Back"
            className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          {/* Center: Surah + Page (opens Index) */}
          <button
            type="button"
            onClick={() => setIndexOpen(true)}
            className="min-w-0 flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <span className="font-semibold text-xs sm:text-sm truncate">
              {activeSurahLatin}
            </span>
            <span className="opacity-40">·</span>
            <span className="text-xs sm:text-sm opacity-75 tabular-nums shrink-0">
              {currentPage} / {TOTAL_MUSHAF_PAGES}
            </span>
          </button>

          {/* Right: Compact Edition Button + Translation/Verses + Bookmark + Settings + Index */}
          <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title={t.edition}
              className={cn(
                "h-8 px-2 rounded-lg text-[11px] font-semibold border transition-colors whitespace-nowrap",
                prefs.mushafStyle === "tajweed"
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : isNight
                    ? "border-white/15 bg-white/5 text-[#EDE7D9]"
                    : "border-black/15 bg-black/[0.04] text-current"
              )}
            >
              {language === "de" ? currentEdition.shortDe : currentEdition.shortEn}
            </button>

            <button
              type="button"
              onClick={() => setVersesOpen(true)}
              aria-label={t.pageVerses}
              title={t.pageVerses}
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <Languages className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={toggleCurrentPageBookmark}
              aria-label={t.save}
              title={t.save}
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              {isCurrentPageBookmarked ? (
                <BookmarkCheck className="h-[18px] w-[18px] text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Bookmark className="h-[18px] w-[18px]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.settings}
              title={t.settings}
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <SlidersHorizontal className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              aria-label={t.index}
              title={t.index}
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            >
              <List className="h-[18px] w-[18px]" />
            </button>
          </div>
        </div>
      </header>

      {/* CENTER BOOK STAGE (Full-Screen Adaptive 90-100% + Smooth Book-Flip Animations) */}
      <main
        className={cn(
          "relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden touch-pan-y",
          desktopPadClass
        )}
        style={{ perspective: "1800px" }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => {
          if (swipedRef.current) {
            swipedRef.current = false;
            return;
          }
          setHudVisible((v) => !v);
        }}
      >
        {/* Desktop Side Page-Turn Chevrons (RTL: Left button = Next Page, Right button = Prev Page) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goNextPage();
          }}
          disabled={currentPage >= TOTAL_MUSHAF_PAGES}
          aria-label="Next page"
          className={cn(
            "hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full items-center justify-center border shadow-sm transition-all disabled:opacity-25",
            isNight
              ? "bg-[#181A1F]/90 border-white/10 text-white hover:bg-[#23262D]"
              : "bg-white/90 border-black/10 text-zinc-800 hover:bg-white"
          )}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            goPrevPage();
          }}
          disabled={currentPage <= 1}
          aria-label="Previous page"
          className={cn(
            "hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full items-center justify-center border shadow-sm transition-all disabled:opacity-25",
            isNight
              ? "bg-[#181A1F]/90 border-white/10 text-white hover:bg-[#23262D]"
              : "bg-white/90 border-black/10 text-zinc-800 hover:bg-white"
          )}
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* PHYSICAL PRINTED BOOK-PAGE STAGE (Adjustable 75%-100% Scale) */}
        <div
          style={{
            height: `${pageZoom}%`,
            maxHeight: "100%",
            maxWidth: `${pageZoom}%`,
            transform: dragX !== 0 ? `translate3d(${dragX}px, 0, 0)` : undefined,
            transition: isDragging
              ? "none"
              : "transform 240ms cubic-bezier(0.22, 1, 0.36, 1), height 140ms ease-out, max-width 140ms ease-out",
          }}
          className={cn(
            "relative w-full sm:w-auto sm:aspect-[10/16] flex flex-col overflow-hidden",
            isFullEdge ? "sm:max-w-[680px]" : "sm:max-w-[580px]",
            pageCardBgClass,
            // Authentic elevated physical book-page card on tablet/desktop, true full-bleed on mobile
            isFullEdge ? "sm:rounded-xl" : "sm:rounded-2xl",
            "sm:border",
            activeThemeTokens.cardBorder
          )}
        >
          {/* Subtle inner book binding spine shadow on desktop */}
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none hidden sm:block absolute inset-y-0 w-7 z-20",
              currentPage % 2 === 1
                ? "left-0 bg-gradient-to-r"
                : "right-0 bg-gradient-to-l",
              isNight
                ? "from-black/35 to-transparent"
                : "from-black/[0.06] to-transparent"
            )}
          />

          {/* Quiet Inside-Book Top Header (Surah left, Juz right) — Never clipped */}
          <div
            className={cn(
              "shrink-0 flex items-center justify-between px-3 sm:px-5 pt-1.5 pb-0.5 text-[11px] sm:text-xs font-medium tracking-wide",
              activeThemeTokens.metaText
            )}
          >
            <span className="truncate">{activeSurahLatin}</span>
            <span
              dir="rtl"
              className="font-arabic text-xs sm:text-sm opacity-85 px-2 truncate"
            >
              {activeSurahArabic}
            </span>
            <span className="shrink-0 tabular-nums">
              {t.juzPrefix} {activeJuzNumber}
            </span>
          </div>

          {/* OFFICIAL READY-MADE HIGH-RES PRINTED MUSHAF PAGE ARTWORK (Dual-Layer Animated) */}
          <div
            className="relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden"
            style={{
              padding: `${imageInnerPad}px`,
              perspective: "1800px",
            }}
          >
            {/* Subtle loading spinner only while current page image isn't painted yet */}
            {imgLoadedUrl !== activeImageUrl && !imgError && !turnAnim && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none z-0">
                <Loader2 className="h-6 w-6 animate-spin text-emerald-600/70" />
              </div>
            )}

            {/* INCOMING / ACTIVE PAGE LAYER */}
            {imgError ? (
              <div className="flex flex-col items-center justify-center text-center gap-3 px-6 z-10">
                <p className="text-sm opacity-75">{t.errorPage}</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImgError(false);
                    setImgAttempt(0);
                    setImgRetryKey((k) => k + 1);
                  }}
                >
                  <RefreshCw className="h-4 w-4 mr-1.5" />
                  {t.retry}
                </Button>
              </div>
            ) : (
              <div
                key={`page-in-${turnAnim ? turnAnim.id : currentPage}`}
                className={cn(
                  "absolute inset-0 flex items-center justify-center",
                  inAnimClass
                )}
                style={{ padding: `${imageInnerPad}px` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={`${activeImageUrl}-${imgRetryKey}`}
                  src={activeImageUrl}
                  alt={`${activeSurahLatin} — ${t.pageShort} ${currentPage}`}
                  draggable={false}
                  decoding="async"
                  fetchPriority="high"
                  onLoad={() => {
                    setImgLoadedUrl(activeImageUrl);
                    setImgError(false);
                  }}
                  onError={() => {
                    if (imgAttempt + 1 < imageUrls.length) {
                      setImgAttempt((a) => a + 1);
                    } else {
                      setImgError(true);
                    }
                  }}
                  className={cn(
                    "h-full w-full object-contain transition-opacity duration-150",
                    imgLoadedUrl === activeImageUrl || turnAnim
                      ? "opacity-100"
                      : "opacity-0",
                    pageImgFilterClass
                  )}
                />
              </div>
            )}

            {/* OUTGOING PAGE LAYER (Flips / Slides away smoothly — zero blank flash!) */}
            {turnAnim && prefs.pageTransition !== "none" && (
              <div
                key={`page-out-${turnAnim.id}`}
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 z-10 flex items-center justify-center",
                  pageCardBgClass,
                  outAnimClass
                )}
                style={{ padding: `${imageInnerPad}px` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={turnAnim.fromUrl}
                  alt=""
                  draggable={false}
                  className={cn(
                    "h-full w-full object-contain",
                    pageImgFilterClass
                  )}
                />
              </div>
            )}
          </div>

          {/* Quiet Inside-Book Bottom Page Number (Always Visible, Never Clipped!) */}
          <div
            className={cn(
              "shrink-0 flex items-center justify-center gap-3 px-4 pt-0.5 pb-1.5 text-[11px] sm:text-xs font-medium tabular-nums",
              activeThemeTokens.metaText
            )}
          >
            <span className="h-px w-8 bg-current opacity-20" />
            <span>
              {currentPage} / {TOTAL_MUSHAF_PAGES}
            </span>
            <span className="h-px w-8 bg-current opacity-20" />
          </div>
        </div>
      </main>

      {/* COLLAPSIBLE NON-OVERLAPPING BOTTOM AUDIO BAR (Revealed on tap or while playing) */}
      <footer
        className={cn(
          "shrink-0 w-full border-t transition-all duration-200 overflow-hidden z-20",
          hudBarClass,
          showBottomAudioBar
            ? "h-14 opacity-100"
            : "h-0 opacity-0 border-t-0 pointer-events-none"
        )}
      >
        <div className="mx-auto max-w-2xl h-14 px-3 flex items-center justify-between gap-2">
          {/* Left: Active Ayah / Reciter */}
          <button
            type="button"
            onClick={() => setVersesOpen(true)}
            className="min-w-0 flex-1 text-left flex items-center gap-2 py-1 pr-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold truncate">
                {activeAyah
                  ? `${activeAyah.surah.englishName} ${activeAyah.surah.number}:${activeAyah.numberInSurah}`
                  : activeSurahLatin}
              </div>
              <div className="text-[11px] opacity-65 truncate">
                {currentReciter.nameLatin}
              </div>
            </div>
          </button>

          {/* Center: Clean Audio Transport */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={goNextPage}
              disabled={currentPage >= TOTAL_MUSHAF_PAGES}
              aria-label="Next page"
              className="h-9 w-8 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (pageData && activeAyahIndex > 0) {
                  void playAyahAtIndex(activeAyahIndex - 1);
                }
              }}
              disabled={!pageData || activeAyahIndex <= 0}
              aria-label="Previous ayah"
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => void togglePlayPause()}
              aria-label={isPlaying ? t.pause : t.play}
              className="h-10 w-10 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 active:scale-95 flex items-center justify-center shadow-sm transition-all"
            >
              {audioLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                if (pageData && activeAyahIndex >= 0 && activeAyahIndex + 1 < pageData.ayahs.length) {
                  void playAyahAtIndex(activeAyahIndex + 1);
                }
              }}
              disabled={
                !pageData ||
                activeAyahIndex < 0 ||
                activeAyahIndex + 1 >= pageData.ayahs.length
              }
              aria-label="Next ayah"
              className="h-9 w-9 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
            >
              <SkipForward className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={goPrevPage}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="h-9 w-8 rounded-xl flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>

      {/* ==================================================================== */}
      {/* SHEET 1: PAGE VERSES & 32-LANGUAGE TRANSLATION DRAWER                */}
      {/* ==================================================================== */}
      <Sheet open={versesOpen} onOpenChange={setVersesOpen}>
        <SheetContent
          side="bottom"
          overlayClassName="z-[140] bg-black/50"
          className="z-[150] h-[85dvh] sm:max-w-2xl sm:mx-auto rounded-t-3xl flex flex-col p-0 overflow-hidden"
        >
          <SheetHeader className="px-4 sm:px-5 pt-4 pb-3 border-b border-border/70 shrink-0 text-left">
            <div className="flex items-center justify-between gap-2 pr-8">
              <div>
                <SheetTitle className="text-base font-bold">
                  {activeSurahLatin} · {t.pageShort} {currentPage}
                </SheetTitle>
                <SheetDescription className="text-xs">
                  {t.pageVerses} · {t.juzPrefix} {activeJuzNumber}
                </SheetDescription>
              </div>
            </div>

            {/* 32-Language Translation Selector */}
            <div className="mt-2.5">
              <Select
                value={prefs.translationEdition}
                onValueChange={(val) => updatePrefs({ translationEdition: val })}
              >
                <SelectTrigger className="h-9 rounded-xl text-xs">
                  <Languages className="h-3.5 w-3.5 mr-2 text-emerald-600 shrink-0" />
                  <SelectValue placeholder={t.translationLabel} />
                </SelectTrigger>
                <SelectContent className="z-[160] max-h-72">
                  <div className="p-2 sticky top-0 bg-popover z-10 border-b border-border/60">
                    <Input
                      value={langSearch}
                      onChange={(e) => setLangSearch(e.target.value)}
                      placeholder={t.searchLang}
                      className="h-8 text-xs rounded-lg"
                      onKeyDown={(e) => e.stopPropagation()}
                    />
                  </div>
                  {filteredLanguages.map((ed) => (
                    <SelectItem key={ed.id} value={ed.id} className="text-xs">
                      {language === "de" ? ed.labelDe : ed.labelEn} — {ed.languageNative}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </SheetHeader>

          {/* Verses List on Current Page */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-3 space-y-3">
            {pageMetaLoading && !pageData ? (
              <div className="py-12 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.loadingPage}
              </div>
            ) : pageData && pageData.ayahs.length > 0 ? (
              pageData.ayahs.map((ayah, idx) => {
                const bm = getAyahBookmark(ayah.number);
                const isThisPlaying = isPlaying && activeAyahIndex === idx;
                const translationText = pageTranslations[ayah.number];
                const isEditingNote = editingNoteId === String(ayah.number);

                return (
                  <div
                    key={ayah.number}
                    className={cn(
                      "rounded-2xl border p-3.5 transition-colors",
                      isThisPlaying
                        ? "border-emerald-500/60 bg-emerald-500/[0.06]"
                        : "border-border/70 bg-card"
                    )}
                  >
                    {/* Ayah Reference + Actions */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-xs font-semibold">
                        {ayah.surah.englishName} {ayah.surah.number}:{ayah.numberInSurah}
                      </span>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isThisPlaying) {
                              void togglePlayPause();
                            } else {
                              repeatCounterRef.current = 0;
                              void playAyahAtIndex(idx, pageData);
                            }
                          }}
                          title={isThisPlaying ? t.pause : t.play}
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted text-emerald-600 dark:text-emerald-400"
                        >
                          {isThisPlaying ? (
                            <Pause className="h-4 w-4 fill-current" />
                          ) : (
                            <Play className="h-4 w-4 fill-current" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAyahSaved(ayah)}
                          title={bm ? t.saved : t.save}
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          {bm ? (
                            <BookmarkCheck className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Bookmark className="h-4 w-4" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAyahFavorite(ayah)}
                          title={t.fav}
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <Heart
                            className={cn(
                              "h-4 w-4",
                              bm?.isFavorite && "text-rose-500 fill-rose-500"
                            )}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleAyahPin(ayah)}
                          title={t.pin}
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <Pin
                            className={cn(
                              "h-4 w-4",
                              bm?.isPinned && "text-amber-500 fill-amber-500"
                            )}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => void copyAyahText(ayah)}
                          title={t.copy}
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <Copy className="h-4 w-4" />
                        </button>

                        <Link
                          href="/reminders"
                          title={t.alarm}
                          className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-muted text-muted-foreground hover:text-foreground"
                        >
                          <BellPlus className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>

                    {/* Arabic Uthmani Text */}
                    <p
                      dir="rtl"
                      className="font-arabic text-xl sm:text-2xl leading-[2.1] text-foreground text-right"
                    >
                      {ayah.text}
                    </p>

                    {/* Translation Text */}
                    <div className="mt-2.5 pt-2.5 border-t border-border/50">
                      {translationLoading && !translationText ? (
                        <p className="text-xs text-muted-foreground">
                          {t.loadingTranslation}
                        </p>
                      ) : translationError && !translationText ? (
                        <p className="text-xs text-muted-foreground">
                          {t.errorTranslation}
                        </p>
                      ) : translationText ? (
                        <p
                          dir={currentTranslationEdition.rtl ? "rtl" : "ltr"}
                          className={cn(
                            "text-sm leading-relaxed text-foreground/85",
                            currentTranslationEdition.rtl && "font-arabic text-base text-right"
                          )}
                        >
                          {translationText}
                        </p>
                      ) : null}
                    </div>

                    {/* Personal Note Editor */}
                    {isEditingNote ? (
                      <div className="mt-2.5 flex items-center gap-2">
                        <Input
                          value={noteDraft}
                          onChange={(e) => setNoteDraft(e.target.value)}
                          placeholder={t.notePlaceholder}
                          className="h-8 text-xs rounded-lg"
                          autoFocus
                        />
                        <Button
                          size="sm"
                          className="h-8 rounded-lg px-2.5"
                          onClick={() => saveAyahNote(ayah, noteDraft)}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : bm?.note ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(String(ayah.number));
                          setNoteDraft(bm.note);
                        }}
                        className="mt-2 w-full text-left rounded-lg bg-muted/60 px-2.5 py-1.5 text-xs text-foreground/85 hover:bg-muted"
                      >
                        {bm.note}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(String(ayah.number));
                          setNoteDraft("");
                        }}
                        className="mt-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
                      >
                        + {t.notePlaceholder}
                      </button>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">
                {t.errorPage}
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* ==================================================================== */}
      {/* SHEET 2: SETTINGS DRAWER (Edition, Paper, Page Jump, 11 Qaris, Audio)*/}
      {/* ==================================================================== */}
      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent
          side="bottom"
          overlayClassName="z-[140] bg-black/25"
          className="z-[150] max-h-[82dvh] sm:max-w-lg sm:mx-auto rounded-t-3xl overflow-y-auto px-5 pb-6"
        >
          <SheetHeader className="text-left pb-3">
            <SheetTitle className="text-base font-bold">{t.settings}</SheetTitle>
            <SheetDescription className="text-xs">
              {activeSurahLatin} · {t.pageShort} {currentPage} / {TOTAL_MUSHAF_PAGES}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4">
            {/* 6 Verified High-Resolution Mushaf Editions */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.edition}
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {MUSHAF_EDITIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updatePrefs({ mushafStyle: item.id })}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-left transition-all flex flex-col gap-0.5",
                      prefs.mushafStyle === item.id
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                        : "bg-card text-foreground border-border hover:border-emerald-500/50"
                    )}
                  >
                    <span className="text-xs sm:text-[13px] font-semibold flex items-center gap-1.5 leading-tight">
                      {item.isColorCoded && <Sparkles className="h-3.5 w-3.5 shrink-0" />}
                      <span className="truncate">
                        {language === "de" ? item.labelDe : item.labelEn}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "text-[10px] leading-tight truncate",
                        prefs.mushafStyle === item.id
                          ? "text-emerald-100"
                          : "text-muted-foreground"
                      )}
                    >
                      {language === "de" ? item.descDe : item.descEn}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Page Size / Zoom Slider (75% - 100%) */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t.pageSizeLabel}
                </label>
                <span className="text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {pageZoom}%
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <input
                  type="range"
                  min={75}
                  max={100}
                  step={1}
                  value={pageZoom}
                  onChange={(e) => updatePrefs({ pageZoom: Number(e.target.value) })}
                  aria-label={t.pageSizeLabel}
                  className="flex-1 accent-emerald-600 h-2 cursor-pointer"
                />
                <div className="flex items-center gap-1 shrink-0">
                  {[85, 95, 100].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => updatePrefs({ pageZoom: val })}
                      className={cn(
                        "rounded-lg border px-2 py-1 text-[11px] font-medium tabular-nums transition-colors",
                        pageZoom === val
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-card border-border text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {val}%
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 6 High-Contrast Eye-Friendly Paper Themes */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.paper}
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "white", label: t.paperWhite, icon: Sun },
                    { id: "cream", label: t.paperCream, icon: null },
                    { id: "sepia", label: t.paperSepia, icon: null },
                    { id: "slate", label: t.paperSlate, icon: null },
                    { id: "night", label: t.paperNight, icon: Moon },
                    { id: "charcoal", label: t.paperCharcoal, icon: null },
                  ] as {
                    id: MushafPaperTheme;
                    label: string;
                    icon: typeof Sun | null;
                  }[]
                ).map((item) => {
                  const Icon = item.icon;
                  const tk = themeTokens[item.id];
                  const active = prefs.paperTheme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => updatePrefs({ paperTheme: item.id })}
                      className={cn(
                        "rounded-xl border py-2 px-2 text-xs font-semibold transition-all flex items-center justify-center gap-1",
                        tk.swatch,
                        tk.swatchText,
                        active
                          ? "ring-2 ring-emerald-500 border-emerald-500"
                          : "opacity-90 hover:opacity-100"
                      )}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Smooth Page-Turn Animation Selector */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.pageTurnLabel}
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "flip", label: t.turnFlip },
                    { id: "slide", label: t.turnSlide },
                    { id: "none", label: t.turnNone },
                  ] as { id: MushafPageTransition; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updatePrefs({ pageTransition: item.id })}
                    className={cn(
                      "rounded-xl border py-2 px-2 text-xs font-semibold transition-all",
                      prefs.pageTransition === item.id
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                        : "bg-card text-foreground border-border hover:border-emerald-500/50"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Jump to Page 1..604 */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.goToPage} (1 – {TOTAL_MUSHAF_PAGES})
              </label>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const num = Number(pageJumpInput);
                  if (!Number.isNaN(num) && num >= 1 && num <= TOTAL_MUSHAF_PAGES) {
                    openPage(num);
                    setSettingsOpen(false);
                  }
                }}
                className="mt-2 flex items-center gap-2"
              >
                <Input
                  type="number"
                  min={1}
                  max={TOTAL_MUSHAF_PAGES}
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                  className="h-9 rounded-xl"
                />
                <Button type="submit" size="sm" className="h-9 rounded-xl px-4">
                  {t.go}
                </Button>
              </form>
            </div>

            {/* 11 Qari Reciters */}
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {t.reciter}
              </label>
              <div className="mt-2">
                <Select
                  value={prefs.reciterId}
                  onValueChange={(val) => updatePrefs({ reciterId: val })}
                >
                  <SelectTrigger className="h-10 rounded-xl text-xs sm:text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="z-[160] max-h-72">
                    {MUSHAF_RECITERS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        <div className="flex flex-col text-left">
                          <span className="font-medium text-xs sm:text-sm">
                            {r.nameLatin}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {language === "de" ? r.styleDe : r.styleEn}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Speed & Repeat */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t.speed}
                </label>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {[0.75, 1, 1.25].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => updatePrefs({ playbackRate: rate })}
                      className={cn(
                        "rounded-lg border py-1.5 text-xs font-medium",
                        prefs.playbackRate === rate
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-card border-border"
                      )}
                    >
                      {rate}×
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {t.repeat}
                </label>
                <div className="mt-2 grid grid-cols-3 gap-1">
                  {(
                    [
                      { v: 1, label: "1×" },
                      { v: 3, label: "3×" },
                      { v: 0, label: "∞" },
                    ] as { v: 1 | 3 | 0; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.v}
                      type="button"
                      onClick={() => updatePrefs({ repeatCount: item.v })}
                      className={cn(
                        "rounded-lg border py-1.5 text-xs font-medium flex items-center justify-center gap-0.5",
                        prefs.repeatCount === item.v
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-card border-border"
                      )}
                    >
                      <Repeat className="h-3 w-3 opacity-75" />
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Links: Study View & Reminder */}
            <div className="pt-2 border-t border-border/60 grid grid-cols-2 gap-2">
              <Button asChild variant="outline" size="sm" className="rounded-xl h-9">
                <Link href="/quran">
                  <ScrollText className="h-3.5 w-3.5 mr-1.5" />
                  {t.studyView}
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="rounded-xl h-9">
                <Link href="/reminders">
                  <BellPlus className="h-3.5 w-3.5 mr-1.5" />
                  {t.reminder}
                </Link>
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ==================================================================== */}
      {/* SHEET 3: IN-READER 114-SURAH / 30-JUZ / SAVED INDEX DRAWER           */}
      {/* ==================================================================== */}
      <Sheet open={indexOpen} onOpenChange={setIndexOpen}>
        <SheetContent
          side="right"
          overlayClassName="z-[140] bg-black/50"
          className="z-[150] w-full sm:max-w-md flex flex-col p-4 overflow-hidden"
        >
          <SheetHeader className="text-left pb-3 shrink-0">
            <SheetTitle className="text-base font-bold">{t.index}</SheetTitle>
            <SheetDescription className="text-xs">
              {t.title} · {TOTAL_MUSHAF_PAGES} {t.pageShort}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0 overflow-hidden">
            {renderIndexTabsContent(true)}
          </div>
        </SheetContent>
      </Sheet>

      {/* Ensure prefs hydration doesn't flicker */}
      {!prefsLoaded && null}
    </div>
  );
}
