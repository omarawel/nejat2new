"use client";

import React, {
  useState,
  useEffect,
  useLayoutEffect,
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
  BISMILLAH_UTHMANI,
  getReciterById,
  getTranslationEditionById,
  getAyahAudioUrl,
  getFallbackAyahAudioUrl,
  toArabicIndicDigits,
  fetchMushafPage,
  loadMushafPageFont,
  fetchAyahTranslation,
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
  X,
  RotateCcw,
  Heart,
  Pin,
  PinOff,
  Languages,
  BellPlus,
  Check,
  Minus,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ViewMode = "library" | "reader";
type IndexTab = "surahs" | "juz" | "bookmarks";
type BookmarkFilter = "all" | "pinned" | "favorites";

const FONT_ZOOM_FACTORS = [0.88, 0.94, 1.0, 1.06, 1.12];

const copy = {
  de: {
    title: "Mushaf",
    surahPrefix: "Sure",
    juzPrefix: "Juz'",
    pageShort: "S.",
    tabSurahs: "114 Suren",
    tabJuz: "30 Juz",
    tabSaved: "Gespeichert",
    searchSurah: "Sure suchen...",
    searchLang: "Sprache suchen...",
    resume: "Weiterlesen",
    startNew: "Neu starten",
    lastRead: "Zuletzt gelesen",
    verses: "Verse",
    pinned: "Angepinnt",
    all: "Alle",
    favorites: "Favoriten",
    savedEmpty: "Noch nichts gespeichert.",
    play: "Anhören",
    pause: "Pause",
    save: "Merken",
    saved: "Gemerkt",
    fav: "Favorit",
    pin: "Pin",
    copy: "Kopieren",
    alarm: "Wecker",
    notePlaceholder: "Notiz...",
    settings: "Optionen",
    languages: "Übersetzung",
    index: "Index",
    paperCream: "Mushaf",
    paperWhite: "Weiß",
    paperNight: "Nacht",
    fontSize: "Größe",
    goToPage: "Seite",
    go: "Los",
    reciter: "Qari",
    speed: "Tempo",
    repeat: "Wiederh.",
    studyView: "Studienansicht",
    reminder: "Erinnerung",
    loadingTranslation: "Lädt...",
    errorTranslation: "Nicht verfügbar.",
    errorPage: "Seite konnte nicht geladen werden.",
    retry: "Erneut",
    savedToast: "Gespeichert.",
    removedToast: "Entfernt.",
    copiedToast: "Kopiert.",
    favAddedToast: "Favorisiert.",
    favRemovedToast: "Entfernt.",
    pinAddedToast: "Angepinnt.",
    pinRemovedToast: "Gelöst.",
    audioErrorToast: "Audio nicht verfügbar.",
  },
  en: {
    title: "Mushaf",
    surahPrefix: "Surah",
    juzPrefix: "Juz'",
    pageShort: "P.",
    tabSurahs: "114 Surahs",
    tabJuz: "30 Juz",
    tabSaved: "Saved",
    searchSurah: "Search Surah...",
    searchLang: "Search language...",
    resume: "Resume",
    startNew: "Start New",
    lastRead: "Last Read",
    verses: "Ayahs",
    pinned: "Pinned",
    all: "All",
    favorites: "Favorites",
    savedEmpty: "Nothing saved yet.",
    play: "Play",
    pause: "Pause",
    save: "Save",
    saved: "Saved",
    fav: "Fav",
    pin: "Pin",
    copy: "Copy",
    alarm: "Alarm",
    notePlaceholder: "Note...",
    settings: "Options",
    languages: "Translation",
    index: "Index",
    paperCream: "Mushaf",
    paperWhite: "White",
    paperNight: "Night",
    fontSize: "Size",
    goToPage: "Page",
    go: "Go",
    reciter: "Qari",
    speed: "Speed",
    repeat: "Repeat",
    studyView: "Study View",
    reminder: "Reminder",
    loadingTranslation: "Loading...",
    errorTranslation: "Unavailable.",
    errorPage: "Could not load page.",
    retry: "Retry",
    savedToast: "Saved.",
    removedToast: "Removed.",
    copiedToast: "Copied.",
    favAddedToast: "Favorited.",
    favRemovedToast: "Removed.",
    pinAddedToast: "Pinned.",
    pinRemovedToast: "Unpinned.",
    audioErrorToast: "Audio unavailable.",
  },
} as const;

function SurahOrnamentBanner({
  arabicName,
  isNight,
}: {
  arabicName: string;
  isNight: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center rounded-md border px-3 py-1 my-0.5 select-none overflow-hidden",
        isNight
          ? "border-[#544A34] bg-[#221F18]/90 text-[#F3EBD8]"
          : "border-[#CBB88A] bg-[#F2E9D2]/80 text-[#1F1B15]"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-[2px] rounded-[4px] border",
          isNight ? "border-[#544A34]/45" : "border-[#CBB88A]/55"
        )}
      />
      <span
        dir="rtl"
        className="relative z-10 text-center leading-tight"
        style={{
          fontFamily: "var(--font-mushaf), 'Amiri', serif",
          fontSize: "clamp(1rem, 3.6vw, 1.45rem)",
        }}
      >
        {arabicName}
      </span>
    </div>
  );
}

function clampPage(n: number): number {
  return Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(n)));
}

export function MushafReader() {
  const { language } = useLanguage();
  const t = language === "de" ? copy.de : copy.en;
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const hasExplicitRouteTarget = Boolean(
    searchParams.get("page") ||
      searchParams.get("surah") ||
      searchParams.get("juz")
  );

  // View mode: default to 114-Surah Library unless URL directly specifies a page/surah/juz
  const [viewMode, setViewMode] = useState<ViewMode>(
    hasExplicitRouteTarget ? "reader" : "library"
  );
  const [hudOpen, setHudOpen] = useState<boolean>(false);

  // Page & font state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageData, setPageData] = useState<MushafPageData | null>(null);
  const [loadingPage, setLoadingPage] = useState<boolean>(false);
  const [pageError, setPageError] = useState<boolean>(false);
  const [loadedFontFamily, setLoadedFontFamily] = useState<string | null>(null);
  const [pageJumpInput, setPageJumpInput] = useState<string>("1");

  // Smooth swipe physics state
  const [dragX, setDragX] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [turnAnimClass, setTurnAnimClass] = useState<string>("");
  const swipeRef = useRef<{
    active: boolean;
    lockedAxis: "x" | "y" | null;
    startX: number;
    startY: number;
    lastX: number;
    startTime: number;
  } | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  // Preferences & persistence
  const [prefs, setPrefs] = useState<MushafPrefs>(DEFAULT_MUSHAF_PREFS);
  const [bookmarks, setBookmarks] = useState<MushafBookmark[]>([]);
  const [pinnedSurahs, setPinnedSurahs] = useState<number[]>([]);
  const [lastRead, setLastRead] = useState<MushafLastRead | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Library / drawer / sheet UI state
  const [indexTab, setIndexTab] = useState<IndexTab>("surahs");
  const [bookmarkFilter, setBookmarkFilter] = useState<BookmarkFilter>("all");
  const [surahQuery, setSurahQuery] = useState<string>("");
  const [langQuery, setLangQuery] = useState<string>("");
  const [indexDrawerOpen, setIndexDrawerOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [langPickerOpen, setLangPickerOpen] = useState<boolean>(false);

  // Selected Ayah Bottom Sheet
  const [selectedAyah, setSelectedAyah] = useState<MushafAyah | null>(null);
  const [ayahNoteDraft, setAyahNoteDraft] = useState<string>("");
  const [ayahTranslation, setAyahTranslation] = useState<string>("");
  const [translationLoading, setTranslationLoading] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<boolean>(false);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);
  const [activeGlobalAyah, setActiveGlobalAyah] = useState<number | null>(null);
  const repeatRemainingRef = useRef<number>(1);
  const pendingAutoPlayFirstRef = useRef<boolean>(false);

  // Dynamic dual-axis 15-line font fitting refs
  const viewportBoxRef = useRef<HTMLDivElement | null>(null);
  const measureLineRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [fittedFontPx, setFittedFontPx] = useState<number>(22);

  const activeReciter = useMemo(
    () => getReciterById(prefs.reciterId),
    [prefs.reciterId]
  );
  const activeTranslationEdition = useMemo(
    () => getTranslationEditionById(prefs.translationEdition),
    [prefs.translationEdition]
  );
  const zoomFactor = FONT_ZOOM_FACTORS[prefs.fontStep] ?? 1.0;
  const isNight = prefs.paperTheme === "night";

  // Hydrate saved preferences, bookmarks, pins, lastRead & query params
  useEffect(() => {
    const savedPrefs = loadMushafPrefs();
    const savedBookmarks = loadMushafBookmarks();
    const savedPinned = loadPinnedSurahs();
    const savedLast = loadMushafLastRead();

    if (!localStorage.getItem("nejat_mushaf_prefs_v1")) {
      savedPrefs.translationEdition =
        language === "en" ? "en.sahih" : "de.bubenheim";
    }

    setPrefs(savedPrefs);
    setBookmarks(savedBookmarks);
    setPinnedSurahs(savedPinned);
    setLastRead(savedLast);

    const qPage = Number(searchParams.get("page"));
    const qSurah = Number(searchParams.get("surah"));
    const qJuz = Number(searchParams.get("juz"));

    let initialPage = savedLast?.page || 1;
    let shouldOpenReader = false;

    if (qPage >= 1 && qPage <= TOTAL_MUSHAF_PAGES) {
      initialPage = Math.floor(qPage);
      shouldOpenReader = true;
    } else if (qSurah >= 1 && qSurah <= 114) {
      initialPage = MUSHAF_SURAHS[qSurah - 1]?.startPage || 1;
      shouldOpenReader = true;
    } else if (qJuz >= 1 && qJuz <= 30) {
      initialPage = MUSHAF_JUZ_LIST[qJuz - 1]?.startPage || 1;
      shouldOpenReader = true;
    }

    setCurrentPage(initialPage);
    setPageJumpInput(String(initialPage));
    setViewMode(shouldOpenReader ? "reader" : "library");
    setHydrated(true);

    // Warm the likely next page (last read or page 1) immediately in background
    void fetchMushafPage(initialPage).catch(() => {});
    void loadMushafPageFont(initialPage).catch(() => {});
    prefetchAdjacentMushafPages(initialPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updatePrefs = useCallback((patch: Partial<MushafPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveMushafPrefs(next);
      return next;
    });
  }, []);

  const loadPage = useCallback(async (pageNum: number) => {
    const safePage = clampPage(pageNum);
    setLoadingPage(true);
    setPageError(false);
    try {
      const [data, fontFamily] = await Promise.all([
        fetchMushafPage(safePage),
        loadMushafPageFont(safePage),
      ]);
      setPageData(data);
      setLoadedFontFamily(fontFamily);
      setPageJumpInput(String(safePage));
      prefetchAdjacentMushafPages(safePage);

      const newLast: MushafLastRead = {
        page: safePage,
        juz: data.juz,
        surahNumber: data.primarySurah.number,
        surahLatin: data.primarySurah.englishName,
        surahArabic: data.primarySurah.name,
        updatedAtIso: new Date().toISOString(),
      };
      setLastRead(newLast);
      saveMushafLastRead(newLast);
    } catch {
      setPageError(true);
    } finally {
      setLoadingPage(false);
    }
  }, []);

  // Load page whenever entering reader or changing currentPage
  useEffect(() => {
    if (!hydrated || viewMode !== "reader") return;
    void loadPage(currentPage);
  }, [hydrated, viewMode, currentPage, loadPage]);

  // Lock body scroll in full-screen reader mode
  useEffect(() => {
    if (viewMode !== "reader") return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [viewMode]);

  // Dual-axis exact 15-line auto-fitting (fits BOTH width AND full mobile viewport height with zero overflow!)
  const recomputeLineFit = useCallback(() => {
    const box = viewportBoxRef.current;
    if (!box || !pageData || !pageData.hasQcfLayout) return;

    const boxWidth = box.clientWidth;
    const boxHeight = box.clientHeight;
    if (boxWidth <= 0 || boxHeight <= 0) return;

    const rowCount = Math.max(pageData.rows.length, 1);
    const hasSurahBanner = pageData.rows.some((r) => r.kind === "surah_header");
    const isShortOpening = pageData.pageNumber <= 2;

    // 1. Vertical height budget: reserve small space for surah banners, divide rest evenly across text lines
    const bannerCount = pageData.rows.filter(
      (r) => r.kind === "surah_header"
    ).length;
    const bismillahCount = pageData.rows.filter(
      (r) => r.kind === "bismillah"
    ).length;
    const textLinesCount = Math.max(
      1,
      pageData.rows.filter((r) => r.kind === "text_line").length
    );

    const reservedForBanners = bannerCount * 42 + bismillahCount * 32;
    const availableHeightForText = Math.max(160, boxHeight - reservedForBanners);
    const lineHeightFactor = isShortOpening ? 1.85 : 1.56;
    const maxPxByHeight =
      availableHeightForText / (textLinesCount * lineHeightFactor);

    // 2. Horizontal width budget: measure actual scrollWidth of every QCF line
    const refPx = 30;
    let maxNaturalWidth = 0;
    for (const el of measureLineRefs.current) {
      if (!el) continue;
      const w = el.scrollWidth;
      if (w > maxNaturalWidth) maxNaturalWidth = w;
    }

    const maxPxByWidth =
      maxNaturalWidth > 0
        ? (boxWidth / maxNaturalWidth) * refPx * 0.985
        : Math.min(34, boxWidth / 15);

    const basePx = Math.min(maxPxByWidth, maxPxByHeight);
    const targetPx = basePx * zoomFactor;
    // Clamp so user zoom never overflows either axis
    const hardCap = Math.min(
      maxPxByWidth * 1.01,
      maxPxByHeight * 1.04,
      isShortOpening ? 38 : hasSurahBanner ? 34 : 36
    );
    const clamped = Math.max(13, Math.min(hardCap, targetPx));
    setFittedFontPx(Math.round(clamped * 10) / 10);
  }, [pageData, zoomFactor]);

  useLayoutEffect(() => {
    if (viewMode !== "reader") return;
    recomputeLineFit();
    const raf = window.requestAnimationFrame(() => recomputeLineFit());
    const box = viewportBoxRef.current;
    if (!box || typeof ResizeObserver === "undefined") {
      return () => window.cancelAnimationFrame(raf);
    }
    const observer = new ResizeObserver(() => recomputeLineFit());
    observer.observe(box);
    return () => {
      window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [viewMode, recomputeLineFit, loadedFontFamily, pageData]);

  // Fetch on-demand translation when an Ayah is selected or language changes
  useEffect(() => {
    if (!selectedAyah) return;
    let cancelled = false;
    setTranslationLoading(true);
    setTranslationError(false);

    fetchAyahTranslation(selectedAyah.number, prefs.translationEdition)
      .then((text) => {
        if (!cancelled) setAyahTranslation(text);
      })
      .catch(() => {
        if (!cancelled) {
          setAyahTranslation("");
          setTranslationError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setTranslationLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedAyah, prefs.translationEdition]);

  // Audio Playback Engine
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setIsAudioLoading(false);
    setActiveGlobalAyah(null);
    pendingAutoPlayFirstRef.current = false;
  }, []);

  const playAyahByGlobalNumber = useCallback(
    (ayah: MushafAyah, resetRepeat = true) => {
      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.pause();

      if (resetRepeat) {
        repeatRemainingRef.current =
          prefs.repeatCount === 0 ? 9999 : prefs.repeatCount;
      }

      const primaryUrl = getAyahAudioUrl(
        activeReciter,
        ayah.number,
        ayah.surah.number,
        ayah.numberInSurah
      );
      const fallbackUrl = getFallbackAyahAudioUrl(ayah.number);

      setActiveGlobalAyah(ayah.number);
      setIsAudioLoading(true);
      audio.src = primaryUrl;
      audio.playbackRate = prefs.playbackRate;

      let triedFallback = false;
      audio.onerror = () => {
        if (!triedFallback && primaryUrl !== fallbackUrl) {
          triedFallback = true;
          audio.src = fallbackUrl;
          audio.playbackRate = prefs.playbackRate;
          void audio.play().catch(() => {
            setIsAudioLoading(false);
            setIsPlaying(false);
            toast({ title: t.audioErrorToast, variant: "destructive" });
          });
        } else {
          setIsAudioLoading(false);
          setIsPlaying(false);
          toast({ title: t.audioErrorToast, variant: "destructive" });
        }
      };

      audio.oncanplay = () => setIsAudioLoading(false);
      audio.onplaying = () => {
        setIsAudioLoading(false);
        setIsPlaying(true);
      };

      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setIsAudioLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsAudioLoading(false);
        });
    },
    [activeReciter, prefs.playbackRate, prefs.repeatCount, t.audioErrorToast, toast]
  );

  // Auto-advance to next Ayah and automatically flip page when needed
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      if (!pageData || activeGlobalAyah === null) {
        setIsPlaying(false);
        return;
      }
      const idx = pageData.ayahs.findIndex((a) => a.number === activeGlobalAyah);
      if (idx === -1) {
        setIsPlaying(false);
        return;
      }
      if (prefs.repeatCount === 0) {
        playAyahByGlobalNumber(pageData.ayahs[idx], false);
        return;
      }
      if (repeatRemainingRef.current > 1) {
        repeatRemainingRef.current -= 1;
        playAyahByGlobalNumber(pageData.ayahs[idx], false);
        return;
      }
      if (idx + 1 < pageData.ayahs.length) {
        playAyahByGlobalNumber(pageData.ayahs[idx + 1], true);
      } else if (currentPage < TOTAL_MUSHAF_PAGES) {
        pendingAutoPlayFirstRef.current = true;
        setCurrentPage((p) => clampPage(p + 1));
      } else {
        setIsPlaying(false);
        setActiveGlobalAyah(null);
      }
    };

    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, [
    pageData,
    activeGlobalAyah,
    currentPage,
    prefs.repeatCount,
    playAyahByGlobalNumber,
  ]);

  useEffect(() => {
    if (
      pendingAutoPlayFirstRef.current &&
      pageData &&
      pageData.pageNumber === currentPage &&
      pageData.ayahs.length > 0
    ) {
      pendingAutoPlayFirstRef.current = false;
      playAyahByGlobalNumber(pageData.ayahs[0], true);
    }
  }, [pageData, currentPage, playAyahByGlobalNumber]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = prefs.playbackRate;
    }
  }, [prefs.playbackRate]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!pageData || pageData.ayahs.length === 0) return;
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    if (activeGlobalAyah !== null && audioRef.current?.src) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          const found =
            pageData.ayahs.find((a) => a.number === activeGlobalAyah) ||
            pageData.ayahs[0];
          playAyahByGlobalNumber(found, true);
        });
      return;
    }
    playAyahByGlobalNumber(pageData.ayahs[0], true);
  }, [pageData, isPlaying, activeGlobalAyah, playAyahByGlobalNumber]);

  const stepAyah = useCallback(
    (delta: -1 | 1) => {
      if (!pageData || pageData.ayahs.length === 0) return;
      const idx =
        activeGlobalAyah !== null
          ? pageData.ayahs.findIndex((a) => a.number === activeGlobalAyah)
          : 0;
      const nextIdx = Math.max(
        0,
        Math.min(pageData.ayahs.length - 1, (idx === -1 ? 0 : idx) + delta)
      );
      playAyahByGlobalNumber(pageData.ayahs[nextIdx], true);
    },
    [pageData, activeGlobalAyah, playAyahByGlobalNumber]
  );

  // Smooth directional page change
  const goToPage = useCallback(
    (targetPage: number, direction?: "next" | "prev") => {
      const clamped = clampPage(targetPage);
      if (clamped === currentPage && viewMode === "reader") return;
      stopAudio();
      setSelectedAyah(null);
      if (direction) {
        setTurnAnimClass(
          direction === "next"
            ? "animate-in fade-in-0 slide-in-from-left-4 duration-200"
            : "animate-in fade-in-0 slide-in-from-right-4 duration-200"
        );
      } else {
        setTurnAnimClass("");
      }
      setCurrentPage(clamped);
      setViewMode("reader");
      setIndexDrawerOpen(false);
    },
    [currentPage, viewMode, stopAudio]
  );

  const openFromLibrary = useCallback(
    (page: number) => {
      stopAudio();
      setSelectedAyah(null);
      setHudOpen(false);
      setTurnAnimClass("");
      setCurrentPage(clampPage(page));
      setViewMode("reader");
    },
    [stopAudio]
  );

  // Keyboard navigation in reader mode
  useEffect(() => {
    if (viewMode !== "reader") return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentPage < TOTAL_MUSHAF_PAGES) goToPage(currentPage + 1, "next");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentPage > 1) goToPage(currentPage - 1, "prev");
      } else if (e.key === "Escape") {
        if (selectedAyah) {
          setSelectedAyah(null);
        } else if (hudOpen) {
          setHudOpen(false);
        } else {
          stopAudio();
          setViewMode("library");
        }
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlayPause();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewMode, currentPage, selectedAyah, hudOpen, goToPage, stopAudio, togglePlayPause]);

  // Real-time finger-following touch + pointer swipe handlers (RTL Madani book: swipe RIGHT -> Next page, swipe LEFT -> Prev page)
  const beginSwipe = (clientX: number, clientY: number) => {
    if (selectedAyah || settingsOpen || indexDrawerOpen || langPickerOpen) return;
    swipeRef.current = {
      active: true,
      lockedAxis: null,
      startX: clientX,
      startY: clientY,
      lastX: clientX,
      startTime: Date.now(),
    };
    setIsDragging(false);
    setDragX(0);
  };

  const moveSwipe = (clientX: number, clientY: number) => {
    const s = swipeRef.current;
    if (!s || !s.active) return;

    const dx = clientX - s.startX;
    const dy = clientY - s.startY;

    if (!s.lockedAxis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        s.lockedAxis = "x";
        setIsDragging(true);
      } else if (Math.abs(dy) > 14) {
        s.lockedAxis = "y";
        return;
      } else {
        return;
      }
    }

    if (s.lockedAxis === "x") {
      s.lastX = clientX;
      // Add gentle rubber-band resistance at pages 1 and 604
      const atBoundary =
        (dx > 0 && currentPage >= TOTAL_MUSHAF_PAGES) ||
        (dx < 0 && currentPage <= 1);
      const effectiveDx = atBoundary ? dx * 0.25 : dx;
      setDragX(Math.max(-160, Math.min(160, effectiveDx)));
    }
  };

  const endSwipe = () => {
    const s = swipeRef.current;
    swipeRef.current = null;
    if (!s) return;

    const dx = s.lastX - s.startX;
    const dt = Math.max(1, Date.now() - s.startTime);
    const velocity = Math.abs(dx) / dt; // px/ms

    const triggered =
      s.lockedAxis === "x" &&
      (Math.abs(dx) >= 38 || (Math.abs(dx) >= 18 && velocity >= 0.35));

    setIsDragging(false);
    setDragX(0);

    if (s.lockedAxis === "x" && Math.abs(dx) > 10) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 60);
    }

    if (triggered) {
      if (dx > 0 && currentPage < TOTAL_MUSHAF_PAGES) {
        goToPage(currentPage + 1, "next");
      } else if (dx < 0 && currentPage > 1) {
        goToPage(currentPage - 1, "prev");
      }
    }
  };

  // Bookmark, Favorite, Pin Ayah & Pin Surah helpers
  const buildBookmarkId = (surahNum: number, ayahNum: number) =>
    `${surahNum}:${ayahNum}`;

  const getBookmarkForAyah = useCallback(
    (ayah: MushafAyah) =>
      bookmarks.find(
        (b) => b.id === buildBookmarkId(ayah.surah.number, ayah.numberInSurah)
      ),
    [bookmarks]
  );

  const isCurrentPageBookmarked = useMemo(
    () => bookmarks.some((b) => b.page === currentPage),
    [bookmarks, currentPage]
  );

  const createBookmarkRecord = useCallback(
    (
      ayah: MushafAyah,
      overrides?: Partial<MushafBookmark>
    ): MushafBookmark => ({
      id: buildBookmarkId(ayah.surah.number, ayah.numberInSurah),
      page: ayah.page,
      juz: ayah.juz,
      surahNumber: ayah.surah.number,
      surahArabic: ayah.surah.name,
      surahLatin: ayah.surah.englishName,
      ayahNumberInSurah: ayah.numberInSurah,
      globalAyahNumber: ayah.number,
      snippetArabic: ayah.text.slice(0, 90),
      note: "",
      createdAtIso: new Date().toISOString(),
      isFavorite: false,
      isPinned: false,
      ...overrides,
    }),
    []
  );

  const upsertAyahBookmark = useCallback(
    (
      ayah: MushafAyah,
      patch: Partial<MushafBookmark>,
      toastMsg?: string
    ) => {
      const id = buildBookmarkId(ayah.surah.number, ayah.numberInSurah);
      setBookmarks((prev) => {
        const existing = prev.find((b) => b.id === id);
        let next: MushafBookmark[];
        if (existing) {
          next = prev.map((b) => (b.id === id ? { ...b, ...patch } : b));
        } else {
          next = [createBookmarkRecord(ayah, patch), ...prev];
        }
        saveMushafBookmarks(next);
        return next;
      });
      if (toastMsg) toast({ title: toastMsg });
    },
    [createBookmarkRecord, toast]
  );

  const removeBookmark = useCallback(
    (id: string) => {
      setBookmarks((prev) => {
        const next = prev.filter((b) => b.id !== id);
        saveMushafBookmarks(next);
        return next;
      });
      toast({ title: t.removedToast });
    },
    [t.removedToast, toast]
  );

  const toggleSaveCurrentPage = useCallback(() => {
    if (!pageData || pageData.ayahs.length === 0) return;
    const existing = bookmarks.find((b) => b.page === currentPage);
    if (existing) {
      removeBookmark(existing.id);
    } else {
      upsertAyahBookmark(pageData.ayahs[0], {}, t.savedToast);
    }
  }, [pageData, bookmarks, currentPage, removeBookmark, upsertAyahBookmark, t.savedToast]);

  const toggleFavoriteAyah = useCallback(
    (ayah: MushafAyah) => {
      const existing = getBookmarkForAyah(ayah);
      const nextFav = !existing?.isFavorite;
      upsertAyahBookmark(
        ayah,
        {
          isFavorite: nextFav,
          ...(ayahTranslation
            ? {
                savedTranslationText: ayahTranslation,
                savedTranslationEdition: prefs.translationEdition,
              }
            : {}),
        },
        nextFav ? t.favAddedToast : t.favRemovedToast
      );
    },
    [
      getBookmarkForAyah,
      upsertAyahBookmark,
      ayahTranslation,
      prefs.translationEdition,
      t.favAddedToast,
      t.favRemovedToast,
    ]
  );

  const togglePinAyah = useCallback(
    (ayah: MushafAyah) => {
      const existing = getBookmarkForAyah(ayah);
      const nextPin = !existing?.isPinned;
      upsertAyahBookmark(
        ayah,
        { isPinned: nextPin },
        nextPin ? t.pinAddedToast : t.pinRemovedToast
      );
    },
    [getBookmarkForAyah, upsertAyahBookmark, t.pinAddedToast, t.pinRemovedToast]
  );

  const togglePinSurah = useCallback(
    (surahNumber: number, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      setPinnedSurahs((prev) => {
        const exists = prev.includes(surahNumber);
        const next = exists
          ? prev.filter((n) => n !== surahNumber)
          : [surahNumber, ...prev];
        savePinnedSurahs(next);
        toast({ title: exists ? t.pinRemovedToast : t.pinAddedToast });
        return next;
      });
    },
    [t.pinAddedToast, t.pinRemovedToast, toast]
  );

  const openAyahSheet = useCallback(
    (ayah: MushafAyah, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      if (suppressNextClickRef.current) return;
      setSelectedAyah(ayah);
      const existing = getBookmarkForAyah(ayah);
      setAyahNoteDraft(existing?.note || "");
    },
    [getBookmarkForAyah]
  );

  const handleCopyAyah = useCallback(
    (ayah: MushafAyah) => {
      const parts = [
        ayah.text,
        ayahTranslation ? `\n\n${ayahTranslation}` : "",
        `\n— ${ayah.surah.englishName} (${ayah.surah.number}:${ayah.numberInSurah})`,
      ];
      void navigator.clipboard
        ?.writeText(parts.join(""))
        .then(() => toast({ title: t.copiedToast }))
        .catch(() => {});
    },
    [ayahTranslation, t.copiedToast, toast]
  );

  // Filtered lists
  const filteredSurahs = useMemo(() => {
    const q = surahQuery.trim().toLowerCase();
    if (!q) return MUSHAF_SURAHS;
    return MUSHAF_SURAHS.filter(
      (s) =>
        s.latinName.toLowerCase().includes(q) ||
        s.arabicName.includes(q) ||
        String(s.number) === q
    );
  }, [surahQuery]);

  const pinnedSurahObjects = useMemo(
    () =>
      pinnedSurahs
        .map((n) => MUSHAF_SURAHS[n - 1])
        .filter((s): s is (typeof MUSHAF_SURAHS)[number] => Boolean(s)),
    [pinnedSurahs]
  );

  const filteredBookmarks = useMemo(() => {
    const sorted = [...bookmarks].sort((a, b) => {
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
        return a.isPinned ? -1 : 1;
      }
      return b.createdAtIso.localeCompare(a.createdAtIso);
    });
    if (bookmarkFilter === "pinned") return sorted.filter((b) => b.isPinned);
    if (bookmarkFilter === "favorites") return sorted.filter((b) => b.isFavorite);
    return sorted;
  }, [bookmarks, bookmarkFilter]);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return MUSHAF_TRANSLATION_EDITIONS;
    return MUSHAF_TRANSLATION_EDITIONS.filter(
      (ed) =>
        ed.labelDe.toLowerCase().includes(q) ||
        ed.labelEn.toLowerCase().includes(q) ||
        ed.languageNative.toLowerCase().includes(q) ||
        ed.languageCode.toLowerCase().includes(q)
    );
  }, [langQuery]);

  // Ayah lookup map for fast O(1) click resolution
  const ayahsByGlobal = useMemo(() => {
    const map = new Map<number, MushafAyah>();
    if (pageData) {
      for (const a of pageData.ayahs) map.set(a.number, a);
    }
    return map;
  }, [pageData]);

  const activePlayingAyah = useMemo(
    () => (activeGlobalAyah !== null ? ayahsByGlobal.get(activeGlobalAyah) : null),
    [activeGlobalAyah, ayahsByGlobal]
  );

  // Reusable Index List Content (used in both Library Home AND Reader Drawer)
  const renderIndexTabs = (onSelectPage: (page: number) => void) => (
    <div className="flex flex-col h-full min-h-0">
      {/* Compact 3-tab segmented switcher */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-muted/70 p-1 shrink-0">
        {(
          [
            { id: "surahs", label: t.tabSurahs },
            { id: "juz", label: t.tabJuz },
            { id: "bookmarks", label: `${t.tabSaved} (${bookmarks.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setIndexTab(tab.id)}
            className={cn(
              "min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-medium transition-colors truncate",
              indexTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 114 SURAHS */}
      {indexTab === "surahs" && (
        <div className="mt-3 flex flex-col flex-1 min-h-0">
          <div className="relative mb-2.5 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={surahQuery}
              onChange={(e) => setSurahQuery(e.target.value)}
              placeholder={t.searchSurah}
              className="pl-9 h-10 rounded-xl text-sm"
            />
            {surahQuery && (
              <button
                type="button"
                onClick={() => setSurahQuery("")}
                aria-label="Clear"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-0.5 pb-6">
            {!surahQuery && pinnedSurahObjects.length > 0 && (
              <div className="mb-3">
                <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {t.pinned}
                </p>
                <div className="space-y-1">
                  {pinnedSurahObjects.map((s) => (
                    <div
                      key={`pin-${s.number}`}
                      onClick={() => onSelectPage(s.startPage)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectPage(s.startPage);
                        }
                      }}
                      className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 cursor-pointer hover:bg-amber-500/10 active:scale-[0.99] transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-xs font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                          {s.number}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {s.latinName}
                          </p>
                          <p className="text-[11px] text-muted-foreground tabular-nums">
                            {s.ayahCount} {t.verses} · {t.pageShort} {s.startPage}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          dir="rtl"
                          className="text-base leading-none text-foreground/90"
                          style={{
                            fontFamily: "var(--font-mushaf), 'Amiri', serif",
                          }}
                        >
                          {s.arabicName.replace(/^سُورَةُ\s*/u, "")}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => togglePinSurah(s.number, e)}
                          aria-label={t.pin}
                          className="p-2 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-500/15"
                        >
                          <PinOff className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {filteredSurahs.map((s) => {
              const isPinned = pinnedSurahs.includes(s.number);
              const isCurrent =
                viewMode === "reader" && pageData?.primarySurah.number === s.number;
              return (
                <div
                  key={s.number}
                  onClick={() => onSelectPage(s.startPage)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectPage(s.startPage);
                    }
                  }}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 cursor-pointer active:scale-[0.99] transition border",
                    isCurrent
                      ? "border-primary/40 bg-primary/8"
                      : "border-transparent hover:bg-muted/60"
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold text-foreground/80 tabular-nums">
                      {s.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {s.latinName}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">
                        {s.ayahCount} {t.verses} · {t.pageShort} {s.startPage}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      dir="rtl"
                      className="text-base leading-none text-foreground/90"
                      style={{
                        fontFamily: "var(--font-mushaf), 'Amiri', serif",
                      }}
                    >
                      {s.arabicName.replace(/^سُورَةُ\s*/u, "")}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => togglePinSurah(s.number, e)}
                      aria-label={t.pin}
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        isPinned
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-muted-foreground/50 hover:text-foreground"
                      )}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 30 JUZ */}
      {indexTab === "juz" && (
        <div className="mt-3 flex-1 overflow-y-auto space-y-1 pr-0.5 pb-6">
          {MUSHAF_JUZ_LIST.map((j) => {
            const isCurrent = viewMode === "reader" && pageData?.juz === j.juz;
            return (
              <button
                key={j.juz}
                type="button"
                onClick={() => onSelectPage(j.startPage)}
                className={cn(
                  "w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition border active:scale-[0.99]",
                  isCurrent
                    ? "border-primary/40 bg-primary/8"
                    : "border-transparent hover:bg-muted/60"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-semibold tabular-nums">
                    {j.juz}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {t.juzPrefix} {j.juz} · {j.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground truncate tabular-nums">
                      {language === "de" ? j.rangeDe : j.rangeEn} · {t.pageShort}{" "}
                      {j.startPage}
                    </p>
                  </div>
                </div>
                <span
                  dir="rtl"
                  className="text-base shrink-0 text-foreground/90"
                  style={{ fontFamily: "var(--font-mushaf), 'Amiri', serif" }}
                >
                  {j.arabic}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* SAVED / BOOKMARKS */}
      {indexTab === "bookmarks" && (
        <div className="mt-3 flex flex-col flex-1 min-h-0">
          <div className="flex items-center gap-1.5 mb-2.5 shrink-0">
            {(
              [
                { id: "all", label: t.all },
                { id: "pinned", label: t.pinned },
                { id: "favorites", label: t.favorites },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBookmarkFilter(f.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                  bookmarkFilter === f.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 pb-6">
            {filteredBookmarks.length === 0 ? (
              <div className="rounded-xl border border-dashed py-10 px-4 text-center text-sm text-muted-foreground">
                {t.savedEmpty}
              </div>
            ) : (
              filteredBookmarks.map((b) => (
                <div
                  key={b.id}
                  onClick={() => onSelectPage(b.page)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectPage(b.page);
                    }
                  }}
                  className="rounded-xl border bg-card p-3 cursor-pointer hover:bg-muted/40 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {b.isPinned && (
                        <Pin className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                      )}
                      {b.isFavorite && (
                        <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 shrink-0" />
                      )}
                      <span className="text-sm font-semibold truncate">
                        {b.surahLatin} {b.surahNumber}:{b.ayahNumberInSurah}
                      </span>
                      <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                        · {t.pageShort} {b.page}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeBookmark(b.id);
                      }}
                      aria-label="Delete"
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {b.snippetArabic && (
                    <p
                      dir="rtl"
                      className="mt-1.5 text-base leading-relaxed line-clamp-1 text-foreground/90"
                      style={{ fontFamily: "var(--font-mushaf), 'Amiri', serif" }}
                    >
                      {b.snippetArabic}
                    </p>
                  )}
                  {b.note && (
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                      {b.note}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );

  // =========================================================================
  // VIEW 1: CLEAN MOBILE-FIRST 114-SURAH QURAN LIBRARY (DEFAULT ENTRY)
  // =========================================================================
  if (viewMode === "library") {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] max-w-2xl flex-col px-4 py-4 sm:py-6">
        {/* Compact Library Header */}
        <div className="flex items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-bold tracking-tight">{t.title}</h1>
          </div>
          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" className="h-9 rounded-xl text-xs" asChild>
              <Link href="/quran">
                <ScrollText className="h-3.5 w-3.5 mr-1.5" />
                {t.studyView}
              </Link>
            </Button>
          </div>
        </div>

        {/* Last Read Resume / Start New Card */}
        {lastRead && (
          <div className="mb-4 rounded-2xl border border-amber-600/25 bg-[#FAF6EB] dark:bg-amber-950/25 p-3.5 sm:p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800/75 dark:text-amber-300/80">
                  {t.lastRead}
                </p>
                <p className="text-base font-bold text-[#1D1A14] dark:text-[#F4EFE4] truncate">
                  {t.surahPrefix} {lastRead.surahLatin}
                </p>
                <p className="text-xs text-[#5C5649] dark:text-[#C5BCA8] tabular-nums">
                  {t.pageShort} {lastRead.page} · {t.juzPrefix} {lastRead.juz}
                </p>
              </div>
              <span
                dir="rtl"
                className="text-xl text-[#1D1A14] dark:text-[#F4EFE4] shrink-0"
                style={{ fontFamily: "var(--font-mushaf), 'Amiri', serif" }}
              >
                {lastRead.surahArabic.replace(/^سُورَةُ\s*/u, "")}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => openFromLibrary(lastRead.page)}
                className="h-10 rounded-xl font-semibold"
              >
                <BookOpen className="h-4 w-4 mr-1.5" />
                {t.resume}
              </Button>
              <Button
                variant="outline"
                onClick={() => openFromLibrary(1)}
                className="h-10 rounded-xl bg-background/80 font-medium"
              >
                <RotateCcw className="h-4 w-4 mr-1.5" />
                {t.startNew}
              </Button>
            </div>
          </div>
        )}

        {/* Default 114-Surah / 30-Juz / Saved Index */}
        <div className="flex-1 min-h-0 flex flex-col">
          {renderIndexTabs(openFromLibrary)}
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: 100% FULL-SCREEN IMMERSIVE MADANI MUSHAF READER
  // =========================================================================
  const paperSurfaceClass =
    prefs.paperTheme === "night"
      ? "bg-[#141311] text-[#EFE9DC]"
      : prefs.paperTheme === "white"
        ? "bg-[#FFFFFF] text-[#14120F]"
        : "bg-[#FAF6EB] text-[#1D1A14]";

  const quietMetaClass =
    prefs.paperTheme === "night"
      ? "text-[#B6AC98]"
      : prefs.paperTheme === "white"
        ? "text-[#57534E]"
        : "text-[#5C5649]";

  const isEvenPage = currentPage % 2 === 0;
  const activeQcfFont =
    pageData?.hasQcfLayout && loadedFontFamily
      ? `"${loadedFontFamily}", var(--font-mushaf), 'Amiri', serif`
      : "var(--font-mushaf), 'Amiri', serif";

  const showBottomPlayer = hudOpen || isPlaying || isAudioLoading;

  const selectedBookmark = selectedAyah
    ? getBookmarkForAyah(selectedAyah)
    : undefined;

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden select-none touch-pan-y",
        paperSurfaceClass
      )}
      onTouchStart={(e) => {
        if (e.touches.length === 1) {
          beginSwipe(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchMove={(e) => {
        if (e.touches.length === 1) {
          moveSwipe(e.touches[0].clientX, e.touches[0].clientY);
        }
      }}
      onTouchEnd={endSwipe}
      onTouchCancel={endSwipe}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button === 0) {
          beginSwipe(e.clientX, e.clientY);
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") {
          moveSwipe(e.clientX, e.clientY);
        }
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "mouse") endSwipe();
      }}
      onPointerCancel={(e) => {
        if (e.pointerType === "mouse") endSwipe();
      }}
    >
      {/* Realistic Layered Book-Page Edge Stack (Left on even pages like screenshot p.294, Right on odd pages) */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-y-0 z-10 w-[11px]",
          isEvenPage ? "left-0" : "right-0"
        )}
        style={{
          backgroundImage: isNight
            ? "repeating-linear-gradient(to right, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 3px)"
            : "repeating-linear-gradient(to right, rgba(58,48,34,0.16) 0px, rgba(58,48,34,0.16) 1px, rgba(250,246,235,0.85) 1px, rgba(250,246,235,0.85) 3px)",
          boxShadow: isEvenPage
            ? isNight
              ? "inset -2px 0 6px rgba(0,0,0,0.65)"
              : "inset -2px 0 5px rgba(45,38,26,0.12)"
            : isNight
              ? "inset 2px 0 6px rgba(0,0,0,0.65)"
              : "inset 2px 0 5px rgba(45,38,26,0.12)",
        }}
      />

      {/* Subtle Inner Binding Spine Shadow on the opposite edge */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none fixed inset-y-0 z-10 w-6",
          isEvenPage ? "right-0" : "left-0"
        )}
        style={{
          background: isEvenPage
            ? isNight
              ? "linear-gradient(to left, rgba(0,0,0,0.5), transparent)"
              : "linear-gradient(to left, rgba(64,53,36,0.10), transparent)"
            : isNight
              ? "linear-gradient(to right, rgba(0,0,0,0.5), transparent)"
              : "linear-gradient(to right, rgba(64,53,36,0.10), transparent)",
        }}
      />

      {/* ================================================================= */}
      {/* FLOATING TOP HUD (Hidden by default — revealed on header/bg tap!) */}
      {/* ================================================================= */}
      <div
        className={cn(
          "fixed top-0 inset-x-0 z-30 transition-all duration-200 ease-out",
          hudOpen
            ? "translate-y-0 opacity-100 pointer-events-auto"
            : "-translate-y-full opacity-0 pointer-events-none"
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-1 px-2 sm:px-4 pt-[max(env(safe-area-inset-top),8px)] pb-2 border-b backdrop-blur-md shadow-sm",
            isNight
              ? "bg-[#1A1815]/92 border-white/10 text-[#F3EDE0]"
              : "bg-[#FAF6EB]/94 border-black/10 text-[#1D1A14]"
          )}
        >
          {/* Back to 114-Surah Library */}
          <button
            type="button"
            onClick={() => {
              stopAudio();
              setHudOpen(false);
              setViewMode("library");
            }}
            aria-label={t.tabSurahs}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>

          {/* Compact Surah + Page Pill (taps open Index) */}
          <button
            type="button"
            onClick={() => setIndexDrawerOpen(true)}
            className="flex min-w-0 items-center gap-1.5 rounded-xl px-2.5 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition"
          >
            <span className="text-sm font-semibold truncate">
              {pageData?.primarySurah.englishName || t.title}
            </span>
            <span className={cn("text-xs tabular-nums shrink-0", quietMetaClass)}>
              · {currentPage}
            </span>
          </button>

          {/* 4 Minimal Icon Controls */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={toggleSaveCurrentPage}
              aria-label={t.save}
              className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition"
            >
              {isCurrentPageBookmarked ? (
                <BookmarkCheck className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              ) : (
                <Bookmark className="h-5 w-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setLangPickerOpen(true)}
              aria-label={t.languages}
              className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition"
            >
              <Languages className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.settings}
              className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition"
            >
              <SlidersHorizontal className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndexDrawerOpen(true)}
              aria-label={t.index}
              className="flex h-11 w-11 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition"
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* PURE FULL-SCREEN MADANI MUSHAF PAGE (EXACT SCREENSHOT AESTHETIC)  */}
      {/* ================================================================= */}
      <div
        className={cn(
          "relative mx-auto flex h-full w-full max-w-[680px] flex-col justify-between px-4 sm:px-8",
          !isDragging && turnAnimClass
        )}
        style={{
          transform: `translate3d(${dragX}px, 0, 0)`,
          opacity: isDragging ? Math.max(0.75, 1 - Math.abs(dragX) / 420) : 1,
          transition: isDragging
            ? "none"
            : "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease",
        }}
        onClick={() => {
          if (suppressNextClickRef.current) return;
          setHudOpen((prev) => !prev);
        }}
      >
        {/* Quiet Inside-Page Top Header (Tap to reveal HUD!) */}
        <div
          className={cn(
            "flex items-center justify-between pt-[max(env(safe-area-inset-top),10px)] pb-1 shrink-0 cursor-pointer",
            quietMetaClass
          )}
        >
          <span className="text-[13px] sm:text-sm font-normal tracking-normal truncate">
            {pageData
              ? `${t.surahPrefix} ${pageData.primarySurah.englishName}`
              : ""}
          </span>
          <span className="text-[13px] sm:text-sm font-normal tabular-nums shrink-0">
            {pageData ? `${t.juzPrefix} ${pageData.juz}` : ""}
          </span>
        </div>

        {/* Exact 15-Line Mushaf Canvas (Fills full screen cleanly with zero scroll) */}
        <div
          ref={viewportBoxRef}
          className="relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden py-1"
        >
          {pageError && !pageData ? (
            <div
              className="flex flex-col items-center justify-center gap-3 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-sm opacity-75">{t.errorPage}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => void loadPage(currentPage)}
              >
                {t.retry}
              </Button>
            </div>
          ) : !pageData ? (
            <div className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin opacity-50" />
            </div>
          ) : pageData.hasQcfLayout ? (
            <>
              {/* Hidden offscreen measurer for crisp horizontal line fitting */}
              <div
                aria-hidden="true"
                className="pointer-events-none invisible fixed -left-[9999px] top-0 whitespace-nowrap"
                dir="rtl"
                style={{ fontFamily: activeQcfFont, fontSize: "30px" }}
              >
                {pageData.rows.map((row, rIdx) =>
                  row.kind === "text_line" ? (
                    <div
                      key={`m-${row.key}`}
                      ref={(el) => {
                        measureLineRefs.current[rIdx] = el;
                      }}
                      className="inline-block whitespace-nowrap"
                    >
                      {row.words.map((w) => (
                        <span key={w.id}>{w.codeV1}</span>
                      ))}
                    </div>
                  ) : null
                )}
              </div>

              {/* Visible Exact 15-Line King Fahd Complex Madani Page */}
              <div
                dir="rtl"
                className={cn(
                  "flex flex-col w-full",
                  pageData.pageNumber <= 2
                    ? "justify-center gap-2"
                    : "justify-between h-full max-h-[96%]"
                )}
              >
                {pageData.rows.map((row) => {
                  if (row.kind === "surah_header") {
                    return (
                      <SurahOrnamentBanner
                        key={row.key}
                        arabicName={row.surah.name}
                        isNight={isNight}
                      />
                    );
                  }

                  if (row.kind === "bismillah") {
                    return (
                      <div
                        key={row.key}
                        className="text-center leading-tight py-0.5 select-none"
                        style={{
                          fontFamily: "var(--font-mushaf), 'Amiri', serif",
                          fontSize: `${Math.max(16, Math.min(26, fittedFontPx * 0.92))}px`,
                        }}
                      >
                        {BISMILLAH_UTHMANI}
                      </div>
                    );
                  }

                  return (
                    <div
                      key={row.key}
                      className={cn(
                        "flex items-center whitespace-nowrap leading-none",
                        row.centered ? "justify-center gap-[0.04em]" : "justify-between"
                      )}
                      style={{
                        fontFamily: activeQcfFont,
                        fontSize: `${fittedFontPx}px`,
                        lineHeight: pageData.pageNumber <= 2 ? 1.7 : 1.48,
                      }}
                    >
                      {row.words.map((w) => {
                        const isPlayingWord =
                          activeGlobalAyah === w.globalAyahNumber;
                        const isSelectedWord =
                          selectedAyah?.number === w.globalAyahNumber;
                        const ayahObj = ayahsByGlobal.get(w.globalAyahNumber);

                        return (
                          <span
                            key={w.id}
                            onClick={(e) => {
                              if (ayahObj) openAyahSheet(ayahObj, e);
                            }}
                            className={cn(
                              "cursor-pointer rounded-[3px] transition-colors",
                              isPlayingWord &&
                                (isNight
                                  ? "bg-amber-400/25 text-amber-200"
                                  : "bg-amber-400/35 text-black"),
                              !isPlayingWord &&
                                isSelectedWord &&
                                (isNight
                                  ? "bg-emerald-400/20"
                                  : "bg-emerald-600/15")
                            )}
                          >
                            {loadedFontFamily ? w.codeV1 : `${w.textUthmani} `}
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            /* Fallback Uthmani Rendering if QCF unavailable */
            <div
              dir="rtl"
              className="overflow-y-auto text-justify leading-[2.1] px-1"
              style={{
                fontFamily: "var(--font-mushaf), 'Amiri', serif",
                fontSize: `${Math.round(22 * zoomFactor)}px`,
              }}
            >
              {pageData.ayahs.map((ayah) => (
                <span
                  key={ayah.number}
                  onClick={(e) => openAyahSheet(ayah, e)}
                  className={cn(
                    "cursor-pointer rounded px-0.5 transition-colors",
                    activeGlobalAyah === ayah.number &&
                      (isNight ? "bg-amber-400/25" : "bg-amber-400/35")
                  )}
                >
                  {ayah.text}{" "}
                  <span className="inline-block text-[0.75em] opacity-80">
                    ﴿{toArabicIndicDigits(ayah.numberInSurah)}﴾{" "}
                  </span>
                </span>
              ))}
            </div>
          )}

          {/* Subtle corner loader only while an uncached page is fetched */}
          {loadingPage && pageData && (
            <div className="pointer-events-none absolute top-2 right-2">
              <Loader2 className="h-4 w-4 animate-spin opacity-40" />
            </div>
          )}
        </div>

        {/* Quiet Centered Bottom Page Number (Tap toggles HUD) */}
        <div
          className={cn(
            "pb-[max(env(safe-area-inset-bottom),10px)] pt-1 text-center text-[13px] tabular-nums shrink-0 cursor-pointer",
            quietMetaClass
          )}
        >
          {currentPage}
        </div>
      </div>

      {/* ================================================================= */}
      {/* MINIMAL FLOATING BOTTOM MINI-BAR (Revealed on HUD tap or Audio)   */}
      {/* ================================================================= */}
      <div
        className={cn(
          "fixed bottom-[max(env(safe-area-inset-bottom),12px)] inset-x-0 z-30 flex justify-center px-4 transition-all duration-200 ease-out pointer-events-none",
          showBottomPlayer
            ? "translate-y-0 opacity-100"
            : "translate-y-16 opacity-0"
        )}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "pointer-events-auto flex items-center gap-1 rounded-2xl border px-2 py-1.5 backdrop-blur-md shadow-lg",
            isNight
              ? "bg-[#1C1A16]/94 border-white/12 text-[#F3EDE0]"
              : "bg-[#FAF6EB]/95 border-black/12 text-[#1D1A14]"
          )}
        >
          {/* Next Page (Left arrow for RTL book) */}
          <button
            type="button"
            disabled={currentPage >= TOTAL_MUSHAF_PAGES}
            onClick={() => goToPage(currentPage + 1, "next")}
            aria-label="Next page"
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          {/* Prev Ayah */}
          <button
            type="button"
            onClick={() => stepAyah(-1)}
            aria-label="Previous Ayah"
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition"
          >
            <SkipBack className="h-4 w-4" />
          </button>

          {/* Play / Pause Primary Button */}
          <button
            type="button"
            onClick={togglePlayPause}
            aria-label={isPlaying ? t.pause : t.play}
            className="flex h-10 min-w-[44px] items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-primary-foreground shadow-sm active:scale-95 transition"
          >
            {isAudioLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 ml-0.5" />
            )}
            {activePlayingAyah && (
              <span className="text-xs font-semibold tabular-nums">
                {activePlayingAyah.surah.number}:{activePlayingAyah.numberInSurah}
              </span>
            )}
          </button>

          {/* Next Ayah */}
          <button
            type="button"
            onClick={() => stepAyah(1)}
            aria-label="Next Ayah"
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          {/* Prev Page (Right arrow for RTL book) */}
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => goToPage(currentPage - 1, "prev")}
            aria-label="Previous page"
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30 transition"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* COMPACT AYAH BOTTOM SHEET (Tap any Ayah for 32-Lang Translation)  */}
      {/* ================================================================= */}
      <Sheet
        open={Boolean(selectedAyah)}
        onOpenChange={(open) => {
          if (!open) setSelectedAyah(null);
        }}
      >
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[82dvh] overflow-y-auto px-4 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]"
        >
          {selectedAyah && (
            <div className="mx-auto max-w-xl space-y-3">
              {/* Mobile drag handle */}
              <div className="mx-auto h-1 w-10 rounded-full bg-muted-foreground/30" />

              <SheetHeader className="text-left space-y-0.5">
                <SheetTitle className="text-base font-bold flex items-center justify-between gap-2 pr-6">
                  <span>
                    {selectedAyah.surah.englishName} {selectedAyah.surah.number}:
                    {selectedAyah.numberInSurah}
                  </span>
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">
                    {t.pageShort} {selectedAyah.page} · {t.juzPrefix}{" "}
                    {selectedAyah.juz}
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">
                  {t.languages}
                </SheetDescription>
              </SheetHeader>

              {/* 32-Language Selector */}
              <Select
                value={prefs.translationEdition}
                onValueChange={(val) => updatePrefs({ translationEdition: val })}
              >
                <SelectTrigger className="h-10 rounded-xl text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {MUSHAF_TRANSLATION_EDITIONS.map((ed) => (
                    <SelectItem key={ed.id} value={ed.id}>
                      {language === "de" ? ed.labelDe : ed.labelEn}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Translation Text */}
              <div className="rounded-2xl bg-muted/50 p-3.5 text-sm leading-relaxed">
                {translationLoading ? (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.loadingTranslation}</span>
                  </div>
                ) : translationError ? (
                  <p className="text-muted-foreground">{t.errorTranslation}</p>
                ) : (
                  <p dir={activeTranslationEdition.rtl ? "rtl" : "ltr"}>
                    {ayahTranslation}
                  </p>
                )}
              </div>

              {/* Crisp 6-Action Row (1-word labels, ≥44px tap targets) */}
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                <Button
                  variant="secondary"
                  className="h-11 rounded-xl flex-col gap-0.5 text-[11px] px-1"
                  onClick={() => {
                    if (isPlaying && activeGlobalAyah === selectedAyah.number) {
                      togglePlayPause();
                    } else {
                      playAyahByGlobalNumber(selectedAyah, true);
                    }
                  }}
                >
                  {isPlaying && activeGlobalAyah === selectedAyah.number ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                  <span>
                    {isPlaying && activeGlobalAyah === selectedAyah.number
                      ? t.pause
                      : t.play}
                  </span>
                </Button>

                <Button
                  variant={selectedBookmark ? "default" : "secondary"}
                  className="h-11 rounded-xl flex-col gap-0.5 text-[11px] px-1"
                  onClick={() => {
                    if (selectedBookmark) {
                      removeBookmark(selectedBookmark.id);
                    } else {
                      upsertAyahBookmark(
                        selectedAyah,
                        {
                          note: ayahNoteDraft.trim(),
                          savedTranslationText: ayahTranslation,
                          savedTranslationEdition: prefs.translationEdition,
                        },
                        t.savedToast
                      );
                    }
                  }}
                >
                  {selectedBookmark ? (
                    <BookmarkCheck className="h-4 w-4" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                  <span>{selectedBookmark ? t.saved : t.save}</span>
                </Button>

                <Button
                  variant={selectedBookmark?.isFavorite ? "default" : "secondary"}
                  className="h-11 rounded-xl flex-col gap-0.5 text-[11px] px-1"
                  onClick={() => toggleFavoriteAyah(selectedAyah)}
                >
                  <Heart
                    className={cn(
                      "h-4 w-4",
                      selectedBookmark?.isFavorite && "fill-current"
                    )}
                  />
                  <span>{t.fav}</span>
                </Button>

                <Button
                  variant={selectedBookmark?.isPinned ? "default" : "secondary"}
                  className="h-11 rounded-xl flex-col gap-0.5 text-[11px] px-1"
                  onClick={() => togglePinAyah(selectedAyah)}
                >
                  <Pin className="h-4 w-4" />
                  <span>{t.pin}</span>
                </Button>

                <Button
                  variant="secondary"
                  className="h-11 rounded-xl flex-col gap-0.5 text-[11px] px-1"
                  onClick={() => handleCopyAyah(selectedAyah)}
                >
                  <Copy className="h-4 w-4" />
                  <span>{t.copy}</span>
                </Button>

                <Button
                  variant="secondary"
                  className="h-11 rounded-xl flex-col gap-0.5 text-[11px] px-1"
                  asChild
                >
                  <Link href="/profile?reminderPreset=quran">
                    <BellPlus className="h-4 w-4" />
                    <span>{t.alarm}</span>
                  </Link>
                </Button>
              </div>

              {/* Compact 1-Line Optional Note */}
              <div className="flex items-center gap-2">
                <Input
                  value={ayahNoteDraft}
                  onChange={(e) => setAyahNoteDraft(e.target.value)}
                  placeholder={t.notePlaceholder}
                  className="h-10 rounded-xl text-sm"
                />
                <Button
                  size="icon"
                  className="h-10 w-10 rounded-xl shrink-0"
                  aria-label={t.save}
                  onClick={() =>
                    upsertAyahBookmark(
                      selectedAyah,
                      {
                        note: ayahNoteDraft.trim(),
                        savedTranslationText: ayahTranslation,
                        savedTranslationEdition: prefs.translationEdition,
                      },
                      t.savedToast
                    )
                  }
                >
                  <Check className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>

      {/* ================================================================= */}
      {/* QUICK 32-LANGUAGE PICKER SHEET                                    */}
      {/* ================================================================= */}
      <Sheet open={langPickerOpen} onOpenChange={setLangPickerOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl h-[72dvh] flex flex-col px-4 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]"
        >
          <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-muted-foreground/30 shrink-0" />
          <SheetHeader className="text-left pb-2 shrink-0">
            <SheetTitle className="text-base">{t.languages}</SheetTitle>
            <SheetDescription className="sr-only">{t.languages}</SheetDescription>
          </SheetHeader>
          <div className="relative mb-2.5 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={langQuery}
              onChange={(e) => setLangQuery(e.target.value)}
              placeholder={t.searchLang}
              className="pl-9 h-10 rounded-xl text-sm"
            />
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 pb-4">
            {filteredLanguages.map((ed) => {
              const active = ed.id === prefs.translationEdition;
              return (
                <button
                  key={ed.id}
                  type="button"
                  onClick={() => {
                    updatePrefs({ translationEdition: ed.id });
                    setLangPickerOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition",
                    active ? "bg-primary/10 text-primary" : "hover:bg-muted/60"
                  )}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      {language === "de" ? ed.labelDe : ed.labelEn}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {ed.languageNative}
                    </p>
                  </div>
                  {active && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>

      {/* ================================================================= */}
      {/* COMPACT SETTINGS BOTTOM SHEET (Theme, Font, Page, Qari, Speed)    */}
      {/* ================================================================= */}
      <Sheet open={settingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent
          side="bottom"
          className="rounded-t-3xl max-h-[82dvh] overflow-y-auto px-4 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]"
        >
          <div className="mx-auto max-w-xl space-y-4">
            <div className="mx-auto h-1 w-10 rounded-full bg-muted-foreground/30" />
            <SheetHeader className="text-left">
              <SheetTitle className="text-base">{t.settings}</SheetTitle>
              <SheetDescription className="sr-only">{t.settings}</SheetDescription>
            </SheetHeader>

            {/* Paper Theme */}
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "cream", label: t.paperCream, icon: ScrollText },
                  { id: "white", label: t.paperWhite, icon: Sun },
                  { id: "night", label: t.paperNight, icon: Moon },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = prefs.paperTheme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updatePrefs({ paperTheme: item.id })}
                    className={cn(
                      "flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-medium transition",
                      active
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-muted/60"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Font Size + Page Jump */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-xl border px-2 py-1.5">
                <span className="text-xs text-muted-foreground pl-1">
                  {t.fontSize}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    disabled={prefs.fontStep <= 0}
                    onClick={() =>
                      updatePrefs({ fontStep: Math.max(0, prefs.fontStep - 1) })
                    }
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    disabled={prefs.fontStep >= 4}
                    onClick={() =>
                      updatePrefs({ fontStep: Math.min(4, prefs.fontStep + 1) })
                    }
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <form
                className="flex items-center gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  const parsed = Number(pageJumpInput);
                  if (parsed >= 1 && parsed <= TOTAL_MUSHAF_PAGES) {
                    goToPage(parsed);
                    setSettingsOpen(false);
                  }
                }}
              >
                <Input
                  type="number"
                  min={1}
                  max={TOTAL_MUSHAF_PAGES}
                  value={pageJumpInput}
                  onChange={(e) => setPageJumpInput(e.target.value)}
                  placeholder="1-604"
                  className="h-11 rounded-xl text-sm tabular-nums"
                />
                <Button type="submit" className="h-11 rounded-xl px-3 text-xs">
                  {t.go}
                </Button>
              </form>
            </div>

            {/* Qari Reciter Selector */}
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {t.reciter}
              </p>
              <Select
                value={prefs.reciterId}
                onValueChange={(val) => updatePrefs({ reciterId: val })}
              >
                <SelectTrigger className="h-11 rounded-xl text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {MUSHAF_RECITERS.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.nameLatin}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Playback Speed & Repeat */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-xl border p-1">
                {([0.75, 1, 1.25] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => updatePrefs({ playbackRate: rate })}
                    className={cn(
                      "flex-1 h-9 rounded-lg text-xs font-medium tabular-nums transition",
                      prefs.playbackRate === rate
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    {rate}×
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl border p-1">
                {(
                  [
                    { val: 1, label: "1×" },
                    { val: 3, label: "3×" },
                    { val: 0, label: "∞" },
                  ] as const
                ).map((rep) => (
                  <button
                    key={rep.val}
                    type="button"
                    onClick={() => updatePrefs({ repeatCount: rep.val })}
                    className={cn(
                      "flex-1 h-9 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition",
                      prefs.repeatCount === rep.val
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    <Repeat className="h-3 w-3" />
                    <span>{rep.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Compact Quick Links: Reminder + Study View */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button variant="outline" className="h-11 rounded-xl text-xs" asChild>
                <Link href="/profile?reminderPreset=quran">
                  <BellPlus className="h-4 w-4 mr-1.5" />
                  {t.reminder}
                </Link>
              </Button>
              <Button variant="outline" className="h-11 rounded-xl text-xs" asChild>
                <Link
                  href={
                    pageData
                      ? `/quran?surah=${pageData.primarySurah.number}`
                      : "/quran"
                  }
                >
                  <ScrollText className="h-4 w-4 mr-1.5" />
                  {t.studyView}
                </Link>
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* ================================================================= */}
      {/* INDEX DRAWER (114 Surahs / 30 Juz / Saved)                        */}
      {/* ================================================================= */}
      <Sheet open={indexDrawerOpen} onOpenChange={setIndexDrawerOpen}>
        <SheetContent
          side="right"
          className="w-[88vw] max-w-sm flex flex-col p-4 pt-[max(env(safe-area-inset-top),16px)]"
        >
          <SheetHeader className="text-left pb-3 shrink-0">
            <SheetTitle className="text-base">{t.index}</SheetTitle>
            <SheetDescription className="sr-only">{t.index}</SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0">
            {renderIndexTabs((p) => {
              setHudOpen(false);
              goToPage(p);
            })}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
