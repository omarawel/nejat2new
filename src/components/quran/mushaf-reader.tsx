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
  Volume2,
  Loader2,
  Trash2,
  Copy,
  Repeat,
  Sun,
  Moon,
  ScrollText,
  Maximize2,
  Minimize2,
  X,
  RotateCcw,
  Heart,
  Pin,
  PinOff,
  Languages,
  BellPlus,
} from "lucide-react";
import { cn } from "@/lib/utils";

type IndexTab = "juz" | "surahs" | "bookmarks";
type BookmarkFilter = "all" | "pinned" | "favorites";

// Gentle user zoom multipliers (auto-clamped so lines NEVER overflow horizontally on mobile!)
const FONT_ZOOM_FACTORS = [0.88, 0.94, 1.0, 1.06, 1.12];

const copy = {
  de: {
    pageTitle: "Mushaf – Madani Koran (604 Seiten)",
    surahPrefix: "Sure",
    juzPrefix: "Juz'",
    pageLabel: "Seite",
    ofPages: "von 604",
    prevPage: "Zurück",
    nextPage: "Weiter",
    indexButton: "30 Juz & Suren",
    tabJuz: "30 Juz",
    tabSurahs: "114 Suren",
    tabBookmarks: "Gespeichert",
    searchSurah: "Sure suchen (z. B. Al-Kahf, 18, يس)...",
    ayahsCount: "Verse",
    reciterLabel: "Rezitator (Qari)",
    playPage: "Vorlesen",
    playFromAyah: "Ab hier anhören",
    pause: "Pause",
    resumeLastRead: "Weiterlesen",
    lastReadTitle: "Zuletzt gelesen",
    saveCurrentPage: "Aktuelle Seite speichern",
    bookmarkAyah: "Speichern",
    bookmarkedAyah: "Gespeichert",
    removeBookmark: "Entfernen",
    copyArabic: "Kopieren",
    bookmarksEmpty:
      "Noch keine gespeicherten Stellen. Tippe im Mushaf auf einen beliebigen Vers, um ihn zu sichern, zu favorisieren oder anzupinnen.",
    savedPageToast: "Lesezeichen gespeichert.",
    removedBookmarkToast: "Lesezeichen entfernt.",
    copiedToast: "Vers kopiert.",
    audioErrorToast: "Audio konnte nicht geladen werden. Bitte prüfe deine Verbindung.",
    paperCream: "Mushaf",
    paperWhite: "Weiß",
    paperNight: "Nacht",
    focusOn: "Fokus",
    focusOff: "Index",
    ayahWord: "Vers",
    repeatOff: "1×",
    repeat3: "3×",
    repeatInf: "∞",
    studyViewLink: "Studienansicht",
    tapHint: "Tippe auf einen Vers für Übersetzung (15 Sprachen), Audio, Favorit & Pin",
    loadingPage: "Madani-Mushaf Seite wird geladen...",
    errorPage: "Seite konnte nicht geladen werden.",
    retry: "Erneut laden",
    notePlaceholder: "Kurze Notiz (optional, z. B. Freitagslesung)...",
    saveNoteBtn: "Sichern",
    pinnedSurahsHeading: "Angepinnte Suren",
    allSurahsHeading: "Alle Suren",
    pinSurah: "Sure oben anpinnen",
    unpinSurah: "Pin entfernen",
    surahPinnedToast: "Sure oben angepinnt.",
    surahUnpinnedToast: "Sure gelöst.",
    translationLabel: "Übersetzung",
    translationLoading: "Übersetzung wird geladen...",
    translationError: "Übersetzung konnte nicht geladen werden.",
    favoriteAyah: "Favorit",
    favoritedAyah: "Favorisiert",
    favoriteAddedToast: "Vers zu Favoriten hinzugefügt.",
    favoriteRemovedToast: "Aus Favoriten entfernt.",
    pinAyah: "Anpinnen",
    pinnedAyah: "Angepinnt",
    ayahPinnedToast: "Vers oben angepinnt.",
    ayahUnpinnedToast: "Vers-Pin entfernt.",
    filterAll: "Alle",
    filterPinned: "Angepinnt",
    filterFavorites: "Favoriten",
    filterEmpty: "Keine Einträge in diesem Filter.",
    scheduleReminder: "Erinnerung",
  },
  en: {
    pageTitle: "Mushaf – Madani Quran (604 Pages)",
    surahPrefix: "Surah",
    juzPrefix: "Juz'",
    pageLabel: "Page",
    ofPages: "of 604",
    prevPage: "Prev",
    nextPage: "Next",
    indexButton: "30 Juz & Surahs",
    tabJuz: "30 Juz",
    tabSurahs: "114 Surahs",
    tabBookmarks: "Saved",
    searchSurah: "Search Surah (e.g. Al-Kahf, 18, يس)...",
    ayahsCount: "Ayahs",
    reciterLabel: "Reciter (Qari)",
    playPage: "Recite",
    playFromAyah: "Listen from here",
    pause: "Pause",
    resumeLastRead: "Continue",
    lastReadTitle: "Last Read",
    saveCurrentPage: "Save Current Page",
    bookmarkAyah: "Save",
    bookmarkedAyah: "Saved",
    removeBookmark: "Remove",
    copyArabic: "Copy",
    bookmarksEmpty:
      "No saved positions yet. Tap any Ayah on the Mushaf page to view translations, save, favorite, or pin it.",
    savedPageToast: "Reading position saved.",
    removedBookmarkToast: "Bookmark removed.",
    copiedToast: "Ayah copied.",
    audioErrorToast: "Unable to load recitation audio. Please check your connection.",
    paperCream: "Mushaf",
    paperWhite: "White",
    paperNight: "Night",
    focusOn: "Focus",
    focusOff: "Index",
    ayahWord: "Ayah",
    repeatOff: "1×",
    repeat3: "3×",
    repeatInf: "∞",
    studyViewLink: "Study View",
    tapHint: "Tap any Ayah for 15-language translation, Qari audio, favorite & pin",
    loadingPage: "Loading authentic Madani Mushaf page...",
    errorPage: "Could not load this Mushaf page.",
    retry: "Retry",
    notePlaceholder: "Short note (optional, e.g. Friday Al-Kahf)...",
    saveNoteBtn: "Save",
    pinnedSurahsHeading: "Pinned Surahs",
    allSurahsHeading: "All Surahs",
    pinSurah: "Pin Surah to top",
    unpinSurah: "Unpin Surah",
    surahPinnedToast: "Surah pinned to top.",
    surahUnpinnedToast: "Surah unpinned.",
    translationLabel: "Translation",
    translationLoading: "Loading translation...",
    translationError: "Could not load translation.",
    favoriteAyah: "Favorite",
    favoritedAyah: "Favorited",
    favoriteAddedToast: "Ayah added to favorites.",
    favoriteRemovedToast: "Removed from favorites.",
    pinAyah: "Pin Ayah",
    pinnedAyah: "Pinned",
    ayahPinnedToast: "Ayah pinned to top.",
    ayahUnpinnedToast: "Ayah unpinned.",
    filterAll: "All",
    filterPinned: "Pinned",
    filterFavorites: "Favorites",
    filterEmpty: "No saved Ayahs match this filter.",
    scheduleReminder: "Remind Me",
  },
};

/**
 * Authentic Madani Mushaf ornamental Surah cartouche header scaled to fit 1 printed line slot cleanly.
 */
function MadaniSurahHeader({
  surahNameArabic,
  revelationType,
  numberOfAyahs,
  isNight,
}: {
  surahNameArabic: string;
  revelationType: string;
  numberOfAyahs: number;
  isNight: boolean;
}) {
  const revArabic = revelationType === "Meccan" ? "مكية" : "مدنية";
  return (
    <div
      dir="rtl"
      className={cn(
        "my-1 sm:my-1.5 w-full rounded-lg border px-3 py-1 sm:py-1.5 text-center relative overflow-hidden",
        isNight
          ? "border-amber-400/35 bg-amber-500/[0.08] text-[#F5ECD9]"
          : "border-[#C4AC7B] bg-[#F3EAD6]/90 text-[#1F1A12]"
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-[2px] rounded-[6px] border",
          isNight ? "border-amber-400/20" : "border-[#D7C49B]/85"
        )}
      />
      <div className="relative flex items-center justify-between gap-2 px-1">
        <span
          className={cn(
            "text-[10px] sm:text-xs font-medium opacity-75 shrink-0",
            isNight ? "text-amber-200/80" : "text-[#5C4C30]"
          )}
        >
          {revArabic}
        </span>
        <span
          className="text-base sm:text-xl font-bold leading-snug truncate"
          style={{ fontFamily: "var(--font-mushaf), serif" }}
        >
          {surahNameArabic}
        </span>
        <span
          className={cn(
            "text-[10px] sm:text-xs font-medium opacity-75 shrink-0",
            isNight ? "text-amber-200/80" : "text-[#5C4C30]"
          )}
        >
          آياتها {toArabicIndicDigits(numberOfAyahs)}
        </span>
      </div>
    </div>
  );
}

/**
 * Fallback rosette used ONLY if QCF V1 WOFF2 font is completely blocked by a firewall.
 */
function FallbackAyahNumber({
  numberInSurah,
  isNight,
}: {
  numberInSurah: number;
  isNight: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full border text-[0.65em] leading-none px-1.5 py-0.5 mx-1 align-middle",
        isNight
          ? "border-amber-300/45 text-amber-100"
          : "border-[#7C6D51]/60 text-[#2B251B]"
      )}
      style={{ fontFamily: "var(--font-mushaf), serif" }}
    >
      {toArabicIndicDigits(numberInSurah)}
    </span>
  );
}

export function MushafReader() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = copy[langKey];
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>("1");
  const [pageData, setPageData] = useState<MushafPageData | null>(null);
  const [pageFontFamily, setPageFontFamily] = useState<string | null>(null);
  const [loadingPage, setLoadingPage] = useState<boolean>(true);
  const [pageError, setPageError] = useState<string | null>(null);

  const [prefs, setPrefs] = useState<MushafPrefs>(DEFAULT_MUSHAF_PREFS);
  const [bookmarks, setBookmarks] = useState<MushafBookmark[]>([]);
  const [pinnedSurahs, setPinnedSurahs] = useState<number[]>([]);
  const [lastRead, setLastRead] = useState<MushafLastRead | null>(null);
  const [hydrated, setHydrated] = useState<boolean>(false);

  // Navigation & layout state
  const [indexTab, setIndexTab] = useState<IndexTab>("juz");
  const [bookmarkFilter, setBookmarkFilter] = useState<BookmarkFilter>("all");
  const [surahSearch, setSurahSearch] = useState<string>("");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [focusMode, setFocusMode] = useState<boolean>(false);

  // Exact responsive container-width auto-fitting so 15 Madani lines NEVER overflow on mobile
  const mushafLinesBoxRef = useRef<HTMLDivElement | null>(null);
  const [boxWidth, setBoxWidth] = useState<number>(0);
  const [fittedFontPx, setFittedFontPx] = useState<number>(22);

  // Ayah selection + on-demand 15-language translation
  const [selectedAyah, setSelectedAyah] = useState<MushafAyah | null>(null);
  const [bookmarkNoteDraft, setBookmarkNoteDraft] = useState<string>("");
  const [ayahTranslation, setAyahTranslation] = useState<string | null>(null);
  const [translationLoading, setTranslationLoading] = useState<boolean>(false);
  const [translationError, setTranslationError] = useState<boolean>(false);
  const [translationReloadKey, setTranslationReloadKey] = useState<number>(0);

  // Continuous Qari Audio State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioLoading, setAudioLoading] = useState<boolean>(false);
  const [activeGlobalAyah, setActiveGlobalAyah] = useState<number | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const pageDataRef = useRef<MushafPageData | null>(null);
  const prefsRef = useRef<MushafPrefs>(prefs);
  const isPlayingRef = useRef<boolean>(false);
  const repeatCounterRef = useRef<number>(0);
  const pendingAutoPlayNextPageRef = useRef<boolean>(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    pageDataRef.current = pageData;
  }, [pageData]);

  useEffect(() => {
    prefsRef.current = prefs;
  }, [prefs]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Measure the Mushaf inner text column width cleanly on every resize/orientation change
  useEffect(() => {
    const el = mushafLinesBoxRef.current;
    if (!el) return;
    const updateWidth = () => {
      const w = el.clientWidth;
      if (w > 0) setBoxWidth(w);
    };
    updateWidth();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }
    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry && entry.contentRect.width > 0) {
        setBoxWidth(Math.floor(entry.contentRect.width));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [loadingPage, focusMode]);

  // Hydrate saved preferences, bookmarks, pinned Surahs, and URL query params / last-read position
  useEffect(() => {
    const savedPrefs = loadMushafPrefs();
    const savedBookmarks = loadMushafBookmarks();
    const savedPinnedSurahs = loadPinnedSurahs();
    const savedLastRead = loadMushafLastRead();

    setPrefs(savedPrefs);
    setBookmarks(savedBookmarks);
    setPinnedSurahs(savedPinnedSurahs);
    setLastRead(savedLastRead);

    const qpPage = Number(searchParams.get("page"));
    const qpJuz = Number(searchParams.get("juz"));
    const qpSurah = Number(searchParams.get("surah"));

    let initialPage = savedLastRead?.page || 1;
    if (!Number.isNaN(qpPage) && qpPage >= 1 && qpPage <= TOTAL_MUSHAF_PAGES) {
      initialPage = Math.floor(qpPage);
    } else if (!Number.isNaN(qpJuz) && qpJuz >= 1 && qpJuz <= 30) {
      initialPage = MUSHAF_JUZ_LIST[Math.floor(qpJuz) - 1]?.startPage || 1;
    } else if (!Number.isNaN(qpSurah) && qpSurah >= 1 && qpSurah <= 114) {
      initialPage = MUSHAF_SURAHS[Math.floor(qpSurah) - 1]?.startPage || 1;
    }

    setCurrentPage(initialPage);
    setPageInput(String(initialPage));
    setHydrated(true);
  }, [searchParams]);

  // Fetch on-demand translation whenever user taps an Ayah or switches translation language
  useEffect(() => {
    if (!selectedAyah) {
      setAyahTranslation(null);
      setTranslationLoading(false);
      setTranslationError(false);
      return;
    }
    let cancelled = false;
    setTranslationLoading(true);
    setTranslationError(false);
    setAyahTranslation(null);

    fetchAyahTranslation(selectedAyah.number, prefs.translationEdition)
      .then((text) => {
        if (cancelled) return;
        setAyahTranslation(text);
        setTranslationLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setTranslationError(true);
        setTranslationLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedAyah, prefs.translationEdition, translationReloadKey]);

  const updatePrefs = useCallback((patch: Partial<MushafPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      prefsRef.current = next;
      saveMushafPrefs(next);
      if (audioRef.current && patch.playbackRate) {
        audioRef.current.playbackRate = patch.playbackRate;
      }
      return next;
    });
  }, []);

  const stopAudio = useCallback(() => {
    pendingAutoPlayNextPageRef.current = false;
    isPlayingRef.current = false;
    setIsPlaying(false);
    setAudioLoading(false);
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.src = "";
    }
  }, []);

  const playAyahOnCurrentPage = useCallback(
    (ayah: MushafAyah, useFallback = false) => {
      const reciter = getReciterById(prefsRef.current.reciterId);
      const url = useFallback
        ? getFallbackAyahAudioUrl(ayah.number)
        : getAyahAudioUrl(reciter, ayah.number, ayah.surah.number, ayah.numberInSurah);

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.onended = null;
      audio.onerror = null;
      audio.pause();

      setActiveGlobalAyah(ayah.number);
      setAudioLoading(true);
      isPlayingRef.current = true;
      setIsPlaying(true);

      const lr: MushafLastRead = {
        page: ayah.page,
        juz: ayah.juz,
        surahNumber: ayah.surah.number,
        surahLatin: ayah.surah.englishName,
        surahArabic: ayah.surah.name,
        ayahNumberInSurah: ayah.numberInSurah,
        updatedAtIso: new Date().toISOString(),
      };
      setLastRead(lr);
      saveMushafLastRead(lr);

      const currentAyahs = pageDataRef.current?.ayahs || [];
      const currentIdx = currentAyahs.findIndex((a) => a.number === ayah.number);
      const nextAyah = currentIdx >= 0 ? currentAyahs[currentIdx + 1] : undefined;
      if (nextAyah) {
        const nextUrl = getAyahAudioUrl(
          reciter,
          nextAyah.number,
          nextAyah.surah.number,
          nextAyah.numberInSurah
        );
        if (!preloadAudioRef.current) {
          preloadAudioRef.current = new Audio();
        }
        preloadAudioRef.current.preload = "auto";
        preloadAudioRef.current.src = nextUrl;
      }

      audio.src = url;
      audio.playbackRate = prefsRef.current.playbackRate;

      audio.oncanplay = () => {
        setAudioLoading(false);
      };

      audio.onended = () => {
        if (!isPlayingRef.current) return;

        const repeatTarget = prefsRef.current.repeatCount;
        if (repeatTarget === 0) {
          audio.currentTime = 0;
          void audio.play().catch(() => {});
          return;
        }
        if (repeatTarget > 1 && repeatCounterRef.current + 1 < repeatTarget) {
          repeatCounterRef.current += 1;
          audio.currentTime = 0;
          void audio.play().catch(() => {});
          return;
        }
        repeatCounterRef.current = 0;

        const ayahs = pageDataRef.current?.ayahs || [];
        const idx = ayahs.findIndex((a) => a.number === ayah.number);
        if (idx >= 0 && idx + 1 < ayahs.length) {
          playAyahOnCurrentPage(ayahs[idx + 1]);
          return;
        }

        const curPageNum = pageDataRef.current?.pageNumber || 1;
        if (curPageNum < TOTAL_MUSHAF_PAGES) {
          pendingAutoPlayNextPageRef.current = true;
          setCurrentPage(curPageNum + 1);
          setPageInput(String(curPageNum + 1));
        } else {
          stopAudio();
          setActiveGlobalAyah(null);
        }
      };

      audio.onerror = () => {
        if (!useFallback && reciter.id !== "alafasy") {
          playAyahOnCurrentPage(ayah, true);
          return;
        }
        setAudioLoading(false);
        isPlayingRef.current = false;
        setIsPlaying(false);
        toast({ variant: "destructive", description: c.audioErrorToast });
      };

      void audio.play().catch(() => {
        setAudioLoading(false);
        isPlayingRef.current = false;
        setIsPlaying(false);
      });
    },
    [c.audioErrorToast, stopAudio, toast]
  );

  // Load current authentic 15-line Mushaf page AND its exact KFGQPC QCF V1 WOFF2 font in parallel
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    setLoadingPage(true);
    setPageError(null);
    setSelectedAyah(null);

    Promise.all([fetchMushafPage(currentPage), loadMushafPageFont(currentPage)])
      .then(([data, loadedFamily]) => {
        if (cancelled) return;
        setPageData(data);
        pageDataRef.current = data;
        setPageFontFamily(loadedFamily);
        setLoadingPage(false);
        prefetchAdjacentMushafPages(currentPage);

        const lr: MushafLastRead = {
          page: data.pageNumber,
          juz: data.juz,
          surahNumber: data.primarySurah.number,
          surahLatin: data.primarySurah.englishName,
          surahArabic: data.primarySurah.name,
          ayahNumberInSurah: data.ayahs[0]?.numberInSurah,
          updatedAtIso: new Date().toISOString(),
        };
        setLastRead(lr);
        saveMushafLastRead(lr);

        if (pendingAutoPlayNextPageRef.current && data.ayahs.length > 0) {
          pendingAutoPlayNextPageRef.current = false;
          repeatCounterRef.current = 0;
          playAyahOnCurrentPage(data.ayahs[0]);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setPageError(c.errorPage);
        setLoadingPage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hydrated, currentPage, c.errorPage, playAyahOnCurrentPage]);

  // Compute exact fitted font size so ALL 15 printed Madani lines fit cleanly inside the Mushaf width with ZERO horizontal overflow
  useLayoutEffect(() => {
    const box = mushafLinesBoxRef.current;
    if (!box || boxWidth <= 0 || !pageData || loadingPage) return;

    const zoom = FONT_ZOOM_FACTORS[prefs.fontStep] ?? 1.0;
    const isOpeningPage = pageData.pageNumber <= 2;
    const baseRatio = isOpeningPage ? 12.6 : 14.5;
    const targetPx = Math.min(34, Math.max(15, (boxWidth / baseRatio) * zoom));

    // Apply candidate size directly to measure true rendered line widths against boxWidth
    box.style.fontSize = `${targetPx}px`;

    const lineNodes = box.querySelectorAll<HTMLElement>("[data-mushaf-line='true']");
    let maxNaturalWidth = 0;
    lineNodes.forEach((node) => {
      // Measure sum of children widths (accurate even when flex justify-between stretches gaps)
      let childrenSum = 0;
      const children = node.children;
      for (let i = 0; i < children.length; i += 1) {
        childrenSum += (children[i] as HTMLElement).getBoundingClientRect().width;
      }
      // Account for minimal breathing space between words
      const needed = childrenSum + Math.max(0, children.length - 1) * 1.5;
      if (needed > maxNaturalWidth) {
        maxNaturalWidth = needed;
      }
    });

    let finalPx = targetPx;
    if (maxNaturalWidth > boxWidth - 2) {
      finalPx = Math.max(12.5, targetPx * ((boxWidth - 3) / maxNaturalWidth));
    }

    const rounded = Math.floor(finalPx * 10) / 10;
    box.style.fontSize = `${rounded}px`;
    setFittedFontPx(rounded);
  }, [boxWidth, pageData, pageFontFamily, prefs.fontStep, loadingPage]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  const goToPage = useCallback(
    (target: number, keepAudio = false) => {
      const clamped = Math.min(TOTAL_MUSHAF_PAGES, Math.max(1, Math.floor(target)));
      if (!keepAudio) {
        stopAudio();
        setActiveGlobalAyah(null);
      }
      setCurrentPage(clamped);
      setPageInput(String(clamped));
      setMobileDrawerOpen(false);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [stopAudio]
  );

  // Keyboard arrow navigation (Arabic RTL book direction)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowLeft") {
        if (currentPage < TOTAL_MUSHAF_PAGES) goToPage(currentPage + 1);
      } else if (e.key === "ArrowRight") {
        if (currentPage > 1) goToPage(currentPage - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentPage, goToPage]);

  // Touch swipe page turning (natural RTL Arabic Mushaf flip)
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    if (dx > 0 && currentPage < TOTAL_MUSHAF_PAGES) {
      goToPage(currentPage + 1);
    } else if (dx < 0 && currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const handleTogglePlayPause = () => {
    if (!pageData || pageData.ayahs.length === 0) return;

    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      isPlayingRef.current = false;
      setIsPlaying(false);
      return;
    }

    if (
      audioRef.current &&
      audioRef.current.src &&
      activeGlobalAyah !== null &&
      pageData.ayahs.some((a) => a.number === activeGlobalAyah)
    ) {
      isPlayingRef.current = true;
      setIsPlaying(true);
      void audioRef.current.play().catch(() => {});
      return;
    }

    const startAyah = selectedAyah || pageData.ayahs[0];
    repeatCounterRef.current = 0;
    playAyahOnCurrentPage(startAyah);
  };

  const handleStepAyah = (delta: -1 | 1) => {
    if (!pageData || pageData.ayahs.length === 0) return;
    const idx = pageData.ayahs.findIndex((a) => a.number === activeGlobalAyah);
    if (idx === -1) {
      playAyahOnCurrentPage(pageData.ayahs[0]);
      return;
    }
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < pageData.ayahs.length) {
      repeatCounterRef.current = 0;
      playAyahOnCurrentPage(pageData.ayahs[nextIdx]);
    } else if (delta === 1 && currentPage < TOTAL_MUSHAF_PAGES) {
      pendingAutoPlayNextPageRef.current = true;
      setCurrentPage(currentPage + 1);
      setPageInput(String(currentPage + 1));
    } else if (delta === -1 && currentPage > 1) {
      pendingAutoPlayNextPageRef.current = true;
      setCurrentPage(currentPage - 1);
      setPageInput(String(currentPage - 1));
    }
  };

  const handleReciterChange = (nextReciterId: string) => {
    updatePrefs({ reciterId: nextReciterId });
    if (isPlaying && activeGlobalAyah !== null && pageData) {
      const currentAyah = pageData.ayahs.find((a) => a.number === activeGlobalAyah);
      if (currentAyah) {
        setTimeout(() => playAyahOnCurrentPage(currentAyah), 0);
      }
    }
  };

  // Lookup maps for Ayahs, Bookmarks, Favorites, and Pinned Surahs
  const ayahByGlobalMap = useMemo(() => {
    const map = new Map<number, MushafAyah>();
    for (const a of pageData?.ayahs || []) {
      map.set(a.number, a);
    }
    return map;
  }, [pageData]);

  const bookmarkByGlobalMap = useMemo(() => {
    const map = new Map<number, MushafBookmark>();
    for (const b of bookmarks) {
      map.set(b.globalAyahNumber, b);
    }
    return map;
  }, [bookmarks]);

  const isCurrentPageBookmarked = useMemo(
    () => bookmarks.some((b) => b.page === currentPage),
    [bookmarks, currentPage]
  );

  const pinnedSurahSet = useMemo(() => new Set(pinnedSurahs), [pinnedSurahs]);

  const pinnedSurahObjects = useMemo(() => {
    return pinnedSurahs
      .map((num) => MUSHAF_SURAHS[num - 1])
      .filter((s): s is (typeof MUSHAF_SURAHS)[number] => Boolean(s));
  }, [pinnedSurahs]);

  const togglePinSurah = (surahNumber: number) => {
    const alreadyPinned = pinnedSurahs.includes(surahNumber);
    const next = alreadyPinned
      ? pinnedSurahs.filter((n) => n !== surahNumber)
      : [surahNumber, ...pinnedSurahs];
    setPinnedSurahs(next);
    savePinnedSurahs(next);
    toast({
      description: alreadyPinned ? c.surahUnpinnedToast : c.surahPinnedToast,
    });
  };

  const buildBookmarkEntry = (
    ayah: MushafAyah,
    existing: MushafBookmark | undefined,
    overrides: Partial<MushafBookmark> = {}
  ): MushafBookmark => {
    const includeCurrentTranslation =
      selectedAyah?.number === ayah.number && Boolean(ayahTranslation);
    return {
      id: existing?.id || `bm_${ayah.number}`,
      page: ayah.page,
      juz: ayah.juz,
      surahNumber: ayah.surah.number,
      surahArabic: ayah.surah.name,
      surahLatin: ayah.surah.englishName,
      ayahNumberInSurah: ayah.numberInSurah,
      globalAyahNumber: ayah.number,
      snippetArabic: ayah.text.slice(0, 68),
      note: existing?.note || "",
      createdAtIso: existing?.createdAtIso || new Date().toISOString(),
      isFavorite: existing?.isFavorite ?? false,
      isPinned: existing?.isPinned ?? false,
      savedTranslationText: includeCurrentTranslation
        ? ayahTranslation || existing?.savedTranslationText
        : existing?.savedTranslationText,
      savedTranslationEdition: includeCurrentTranslation
        ? prefs.translationEdition
        : existing?.savedTranslationEdition,
      ...overrides,
    };
  };

  const toggleBookmarkForAyah = (ayah: MushafAyah, customNote = "") => {
    const existing = bookmarkByGlobalMap.get(ayah.number);
    if (existing && !customNote.trim()) {
      const next = bookmarks.filter((b) => b.globalAyahNumber !== ayah.number);
      setBookmarks(next);
      saveMushafBookmarks(next);
      toast({ description: c.removedBookmarkToast });
      return;
    }

    const entry = buildBookmarkEntry(ayah, existing, {
      note: customNote.trim() || existing?.note || "",
      createdAtIso: new Date().toISOString(),
    });

    const next = [entry, ...bookmarks.filter((b) => b.globalAyahNumber !== ayah.number)];
    setBookmarks(next);
    saveMushafBookmarks(next);
    setBookmarkNoteDraft("");
    toast({ description: c.savedPageToast });
  };

  const toggleFavoriteForAyah = (ayah: MushafAyah) => {
    const existing = bookmarkByGlobalMap.get(ayah.number);
    const nextFav = !(existing?.isFavorite ?? false);
    const entry = buildBookmarkEntry(ayah, existing, {
      isFavorite: nextFav,
      createdAtIso: existing?.createdAtIso || new Date().toISOString(),
    });
    const next = [entry, ...bookmarks.filter((b) => b.globalAyahNumber !== ayah.number)];
    setBookmarks(next);
    saveMushafBookmarks(next);
    toast({ description: nextFav ? c.favoriteAddedToast : c.favoriteRemovedToast });
  };

  const togglePinForAyah = (ayah: MushafAyah) => {
    const existing = bookmarkByGlobalMap.get(ayah.number);
    const nextPin = !(existing?.isPinned ?? false);
    const entry = buildBookmarkEntry(ayah, existing, {
      isPinned: nextPin,
      createdAtIso: existing?.createdAtIso || new Date().toISOString(),
    });
    const next = [entry, ...bookmarks.filter((b) => b.globalAyahNumber !== ayah.number)];
    setBookmarks(next);
    saveMushafBookmarks(next);
    toast({ description: nextPin ? c.ayahPinnedToast : c.ayahUnpinnedToast });
  };

  const toggleSavedBookmarkFlag = (id: string, flag: "isFavorite" | "isPinned") => {
    const next = bookmarks.map((b) =>
      b.id === id ? { ...b, [flag]: !b[flag] } : b
    );
    setBookmarks(next);
    saveMushafBookmarks(next);
  };

  const handleBookmarkCurrentPage = () => {
    if (!pageData || pageData.ayahs.length === 0) return;
    const targetAyah = selectedAyah || pageData.ayahs[0];
    toggleBookmarkForAyah(targetAyah);
  };

  const handleDeleteBookmark = (id: string) => {
    const next = bookmarks.filter((b) => b.id !== id);
    setBookmarks(next);
    saveMushafBookmarks(next);
    toast({ description: c.removedBookmarkToast });
  };

  const handleCopyAyah = async (ayah: MushafAyah) => {
    try {
      const arabicLine = `${ayah.text} ﴿${toArabicIndicDigits(ayah.numberInSurah)}﴾ — ${ayah.surah.name} (${ayah.surah.englishName} ${ayah.surah.number}:${ayah.numberInSurah})`;
      const fullText =
        selectedAyah?.number === ayah.number && ayahTranslation
          ? `${arabicLine}\n\n${ayahTranslation}`
          : arabicLine;
      await navigator.clipboard.writeText(fullText);
      toast({ description: c.copiedToast });
    } catch {
      // Ignore clipboard errors
    }
  };

  const handlePageJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(pageInput);
    if (!Number.isNaN(num) && num >= 1 && num <= TOTAL_MUSHAF_PAGES) {
      goToPage(num);
    } else {
      setPageInput(String(currentPage));
    }
  };

  // Fallback Surah runs ONLY used if Quran.com API is offline and AlQuran Cloud fallback is active
  const fallbackSurahRuns = useMemo(() => {
    if (!pageData || pageData.rows.length > 0) return [];
    const runs: {
      surah: MushafAyah["surah"];
      startsOnPage: boolean;
      ayahs: MushafAyah[];
    }[] = [];
    for (const ayah of pageData.ayahs) {
      const last = runs[runs.length - 1];
      if (!last || last.surah.number !== ayah.surah.number) {
        runs.push({
          surah: ayah.surah,
          startsOnPage: ayah.numberInSurah === 1,
          ayahs: [ayah],
        });
      } else {
        last.ayahs.push(ayah);
      }
    }
    return runs;
  }, [pageData]);

  const { pinnedFilteredSurahs, otherFilteredSurahs } = useMemo(() => {
    const q = surahSearch.trim().toLowerCase();
    const matches = !q
      ? MUSHAF_SURAHS
      : MUSHAF_SURAHS.filter(
          (s) =>
            s.latinName.toLowerCase().includes(q) ||
            s.arabicName.includes(q) ||
            String(s.number) === q
        );
    const pinnedList = pinnedSurahs
      .map((num) => matches.find((s) => s.number === num))
      .filter((s): s is (typeof MUSHAF_SURAHS)[number] => Boolean(s));
    const others = matches.filter((s) => !pinnedSurahSet.has(s.number));
    return { pinnedFilteredSurahs: pinnedList, otherFilteredSurahs: others };
  }, [surahSearch, pinnedSurahs, pinnedSurahSet]);

  const filteredSortedBookmarks = useMemo(() => {
    const filtered = bookmarks.filter((bm) => {
      if (bookmarkFilter === "pinned") return Boolean(bm.isPinned);
      if (bookmarkFilter === "favorites") return Boolean(bm.isFavorite);
      return true;
    });
    return [...filtered].sort((a, b) => {
      const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned));
      if (pinDiff !== 0) return pinDiff;
      const favDiff = Number(Boolean(b.isFavorite)) - Number(Boolean(a.isFavorite));
      if (favDiff !== 0) return favDiff;
      return b.createdAtIso.localeCompare(a.createdAtIso);
    });
  }, [bookmarks, bookmarkFilter]);

  const selectedTranslationEdition = useMemo(
    () => getTranslationEditionById(prefs.translationEdition),
    [prefs.translationEdition]
  );

  const activeAyahObj = useMemo(() => {
    if (!pageData || activeGlobalAyah === null) return null;
    return pageData.ayahs.find((a) => a.number === activeGlobalAyah) || null;
  }, [pageData, activeGlobalAyah]);

  const isNight = prefs.paperTheme === "night";
  const isCream = prefs.paperTheme === "cream";
  const isEvenPage = currentPage % 2 === 0;
  const useQcfGlyphs = Boolean(pageData?.hasQcfLayout && pageFontFamily);

  // Shared Navigation & Bookmarks Index Content (desktop sidebar + mobile Sheet)
  const renderIndexPanelContent = () => (
    <div className="flex flex-col h-full min-h-0 w-full overflow-x-hidden">
      {/* 3-Tab Segmented Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-muted/80 mb-3 shrink-0">
        {(
          [
            { id: "juz", label: c.tabJuz },
            { id: "surahs", label: c.tabSurahs },
            { id: "bookmarks", label: `${c.tabBookmarks} (${bookmarks.length})` },
          ] as { id: IndexTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setIndexTab(tab.id)}
            className={cn(
              "min-h-[38px] px-1.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap truncate",
              indexTab === tab.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: All 30 Juz */}
      {indexTab === "juz" && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-0.5 space-y-1.5">
          {MUSHAF_JUZ_LIST.map((item) => {
            const isCurrentJuz = pageData?.juz === item.juz;
            return (
              <button
                key={item.juz}
                type="button"
                onClick={() => goToPage(item.startPage)}
                className={cn(
                  "w-full text-left rounded-xl border px-3 py-2.5 transition-colors flex items-center justify-between gap-2 min-h-[54px] overflow-hidden",
                  isCurrentJuz
                    ? "border-primary bg-primary/10"
                    : "border-border/70 bg-card hover:border-primary/45 hover:bg-muted/40"
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-primary tabular-nums shrink-0">
                      {c.juzPrefix} {item.juz}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums truncate">
                      · {c.pageLabel} {item.startPage}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {langKey === "de" ? item.rangeDe : item.rangeEn}
                  </p>
                </div>
                <span
                  dir="rtl"
                  className="text-base sm:text-lg font-semibold text-foreground shrink-0 max-w-[96px] truncate"
                  style={{ fontFamily: "var(--font-mushaf), serif" }}
                >
                  {item.arabic}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Tab 2: All 114 Surahs with Pinned-on-Top & Search */}
      {indexTab === "surahs" && (
        <div className="flex-1 flex flex-col min-h-0 overflow-x-hidden">
          <div className="relative mb-2.5 shrink-0">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={surahSearch}
              onChange={(e) => setSurahSearch(e.target.value)}
              placeholder={c.searchSurah}
              className="pl-9 h-10 text-sm w-full"
            />
          </div>
          <div className="flex-1 overflow-y-auto overflow-x-hidden pr-0.5 space-y-2">
            {pinnedFilteredSurahs.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary px-1 flex items-center gap-1.5">
                  <Pin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{c.pinnedSurahsHeading}</span>
                </p>
                {pinnedFilteredSurahs.map((s) => {
                  const isActiveSurah = pageData?.surahsOnPage.some((sp) => sp.number === s.number);
                  return (
                    <div
                      key={`pinned-${s.number}`}
                      className={cn(
                        "w-full rounded-xl border transition-colors flex items-center gap-1 pr-1 min-h-[54px] overflow-hidden",
                        isActiveSurah
                          ? "border-primary bg-primary/10"
                          : "border-primary/40 bg-primary/[0.05] hover:border-primary/60"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => goToPage(s.startPage)}
                        className="flex-1 min-w-0 text-left px-2.5 py-2 flex items-center justify-between gap-2 overflow-hidden"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="w-7 h-7 rounded-lg bg-primary/15 text-primary text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                            {s.number}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {s.latinName}
                            </p>
                            <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                              {s.ayahCount} {c.ayahsCount} · S.{s.startPage}
                            </p>
                          </div>
                        </div>
                        <span
                          dir="rtl"
                          className="text-sm sm:text-base text-foreground shrink-0 max-w-[78px] truncate"
                          style={{ fontFamily: "var(--font-mushaf), serif" }}
                        >
                          {s.arabicName.replace(/^سُورَةُ\s+/, "")}
                        </span>
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => togglePinSurah(s.number)}
                        aria-label={c.unpinSurah}
                        title={c.unpinSurah}
                        className="h-9 w-9 shrink-0 text-primary hover:bg-primary/15"
                      >
                        <PinOff className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
                {otherFilteredSurahs.length > 0 && (
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1 pt-2">
                    {c.allSurahsHeading}
                  </p>
                )}
              </div>
            )}

            <div className="space-y-1.5">
              {otherFilteredSurahs.map((s) => {
                const isActiveSurah = pageData?.surahsOnPage.some((sp) => sp.number === s.number);
                return (
                  <div
                    key={s.number}
                    className={cn(
                      "w-full rounded-xl border transition-colors flex items-center gap-1 pr-1 min-h-[54px] overflow-hidden",
                      isActiveSurah
                        ? "border-primary bg-primary/10"
                        : "border-border/70 bg-card hover:border-primary/45 hover:bg-muted/40"
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => goToPage(s.startPage)}
                      className="flex-1 min-w-0 text-left px-2.5 py-2 flex items-center justify-between gap-2 overflow-hidden"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="w-7 h-7 rounded-lg bg-primary/12 text-primary text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {s.number}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {s.latinName}
                          </p>
                          <p className="text-[11px] text-muted-foreground tabular-nums truncate">
                            {s.ayahCount} {c.ayahsCount} · S.{s.startPage}
                          </p>
                        </div>
                      </div>
                      <span
                        dir="rtl"
                        className="text-sm sm:text-base text-foreground shrink-0 max-w-[78px] truncate"
                        style={{ fontFamily: "var(--font-mushaf), serif" }}
                      >
                        {s.arabicName.replace(/^سُورَةُ\s+/, "")}
                      </span>
                    </button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => togglePinSurah(s.number)}
                      aria-label={c.pinSurah}
                      title={c.pinSurah}
                      className="h-9 w-9 shrink-0 text-muted-foreground hover:text-primary"
                    >
                      <Pin className="h-4 w-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Saved Reading Positions, Pinned Ayahs & Favorites */}
      {indexTab === "bookmarks" && (
        <div className="flex-1 overflow-y-auto overflow-x-hidden pr-0.5 space-y-3">
          {lastRead && (
            <div className="rounded-xl border border-primary/40 bg-primary/10 p-3 space-y-2 overflow-hidden">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-primary truncate">
                  {c.lastReadTitle}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums shrink-0">
                  {c.juzPrefix} {lastRead.juz} · {c.pageLabel} {lastRead.page}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground truncate min-w-0">
                  {c.surahPrefix} {lastRead.surahLatin}
                  {lastRead.ayahNumberInSurah
                    ? ` · ${c.ayahWord} ${lastRead.ayahNumberInSurah}`
                    : ""}
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => goToPage(lastRead.page)}
                  className="h-8 px-2.5 text-xs shrink-0"
                >
                  {c.resumeLastRead}
                </Button>
              </div>
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            onClick={handleBookmarkCurrentPage}
            disabled={!pageData}
            className="w-full h-10 gap-2 text-xs font-semibold border-primary/40"
          >
            <Bookmark className="h-4 w-4 text-primary shrink-0" />
            <span className="truncate">
              {c.saveCurrentPage} ({c.pageLabel} {currentPage})
            </span>
          </Button>

          {bookmarks.length > 0 && (
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-muted/70">
              {(
                [
                  { id: "all", label: c.filterAll },
                  { id: "pinned", label: c.filterPinned },
                  { id: "favorites", label: c.filterFavorites },
                ] as { id: BookmarkFilter; label: string }[]
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setBookmarkFilter(f.id)}
                  className={cn(
                    "min-h-[32px] px-1.5 rounded-md text-[11px] font-semibold transition-colors truncate",
                    bookmarkFilter === f.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}

          {bookmarks.length === 0 ? (
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed px-1 py-4 text-center">
              {c.bookmarksEmpty}
            </p>
          ) : filteredSortedBookmarks.length === 0 ? (
            <p className="text-xs text-muted-foreground py-4 text-center">
              {c.filterEmpty}
            </p>
          ) : (
            <div className="space-y-2">
              {filteredSortedBookmarks.map((bm) => (
                <div
                  key={bm.id}
                  className={cn(
                    "rounded-xl border bg-card p-3 space-y-2 overflow-hidden",
                    bm.isPinned ? "border-primary/50" : "border-border/75"
                  )}
                >
                  <div className="flex items-start justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => goToPage(bm.page)}
                      className="text-left min-w-0 flex-1 group"
                    >
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {c.surahPrefix} {bm.surahLatin} · {bm.ayahNumberInSurah}
                      </p>
                      <p className="text-[11px] text-muted-foreground tabular-nums mt-0.5 truncate">
                        {c.juzPrefix} {bm.juz} · {c.pageLabel} {bm.page}
                      </p>
                    </button>
                    <div className="flex items-center shrink-0">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleSavedBookmarkFlag(bm.id, "isPinned")}
                        aria-label={bm.isPinned ? c.pinnedAyah : c.pinAyah}
                        className={cn(
                          "h-8 w-8",
                          bm.isPinned
                            ? "text-primary"
                            : "text-muted-foreground hover:text-primary"
                        )}
                      >
                        <Pin className={cn("h-3.5 w-3.5", bm.isPinned && "fill-current")} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleSavedBookmarkFlag(bm.id, "isFavorite")}
                        aria-label={bm.isFavorite ? c.favoritedAyah : c.favoriteAyah}
                        className={cn(
                          "h-8 w-8",
                          bm.isFavorite
                            ? "text-rose-500"
                            : "text-muted-foreground hover:text-rose-500"
                        )}
                      >
                        <Heart className={cn("h-3.5 w-3.5", bm.isFavorite && "fill-current")} />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteBookmark(bm.id)}
                        aria-label={c.removeBookmark}
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  {bm.snippetArabic && (
                    <button
                      type="button"
                      onClick={() => goToPage(bm.page)}
                      dir="rtl"
                      className="block w-full text-right text-base text-foreground/85 truncate"
                      style={{ fontFamily: "var(--font-mushaf), serif" }}
                    >
                      {bm.snippetArabic}...
                    </button>
                  )}
                  {bm.savedTranslationText && (
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 break-words">
                      {bm.savedTranslationText}
                    </p>
                  )}
                  {bm.note && (
                    <p className="text-xs text-primary/90 italic break-words">{bm.note}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-2 sm:px-4 md:px-6 pt-2.5 sm:pt-4 pb-24 sm:pb-12 overflow-x-clip">
      {/* Compact Zero-Overflow Top Controls Bar */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        {/* Row 1 on mobile: Index Drawer + Direct Page Jump + Bookmark */}
        <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden min-h-[40px] px-2.5 gap-1.5 font-semibold shrink-0 text-xs"
            >
              <List className="h-4 w-4 text-primary shrink-0" />
              <span className="whitespace-nowrap">{c.indexButton}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setFocusMode((v) => !v)}
              className="hidden lg:inline-flex h-10 px-3 gap-1.5 shrink-0"
            >
              {focusMode ? (
                <Minimize2 className="h-4 w-4 text-primary" />
              ) : (
                <Maximize2 className="h-4 w-4 text-primary" />
              )}
              <span className="whitespace-nowrap">
                {focusMode ? c.focusOff : c.focusOn}
              </span>
            </Button>

            <form onSubmit={handlePageJumpSubmit} className="flex items-center gap-1.5 shrink-0">
              <Input
                type="number"
                min={1}
                max={TOTAL_MUSHAF_PAGES}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                aria-label={c.pageLabel}
                className="w-16 h-10 text-center font-mono tabular-nums text-sm px-1.5"
              />
              <span className="text-xs text-muted-foreground whitespace-nowrap tabular-nums">
                / {TOTAL_MUSHAF_PAGES}
              </span>
            </form>
          </div>

          {/* Mobile-right quick bookmark button */}
          <Button
            type="button"
            variant={isCurrentPageBookmarked ? "default" : "outline"}
            size="icon"
            onClick={handleBookmarkCurrentPage}
            aria-label={c.saveCurrentPage}
            title={c.saveCurrentPage}
            className="sm:hidden h-10 w-10 shrink-0"
          >
            {isCurrentPageBookmarked ? (
              <BookmarkCheck className="h-4 w-4" />
            ) : (
              <Bookmark className="h-4 w-4 text-primary" />
            )}
          </Button>
        </div>

        {/* Row 2 on mobile (inline right on sm+): Paper Mode + Font Scale + Study View */}
        <div className="flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 min-w-0">
          {/* 3 Authentic Mushaf Paper Modes */}
          <div className="inline-flex items-center rounded-lg border border-border bg-card p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => updatePrefs({ paperTheme: "cream" })}
              title={c.paperCream}
              aria-label={c.paperCream}
              className={cn(
                "min-h-[34px] px-2 sm:px-2.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors",
                prefs.paperTheme === "cream"
                  ? "bg-[#F3E7CC] text-[#2A2215] shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <ScrollText className="h-3.5 w-3.5 shrink-0" />
              <span>{c.paperCream}</span>
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ paperTheme: "white" })}
              title={c.paperWhite}
              aria-label={c.paperWhite}
              className={cn(
                "min-h-[34px] px-2 sm:px-2.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors",
                prefs.paperTheme === "white"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Sun className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">{c.paperWhite}</span>
            </button>
            <button
              type="button"
              onClick={() => updatePrefs({ paperTheme: "night" })}
              title={c.paperNight}
              aria-label={c.paperNight}
              className={cn(
                "min-h-[34px] px-2 sm:px-2.5 rounded-md text-xs font-medium flex items-center gap-1 transition-colors",
                prefs.paperTheme === "night"
                  ? "bg-neutral-900 text-amber-200 shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Moon className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xs:inline sm:inline">{c.paperNight}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Subtle Zoom Scale (auto-clamped to screen width!) */}
            <div className="inline-flex items-center rounded-lg border border-border bg-card overflow-hidden">
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ fontStep: Math.max(0, prefs.fontStep - 1) })
                }
                aria-label="Smaller Arabic font"
                className="min-h-[36px] min-w-[34px] px-2 text-xs font-semibold hover:bg-muted transition-colors"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() =>
                  updatePrefs({ fontStep: Math.min(4, prefs.fontStep + 1) })
                }
                aria-label="Larger Arabic font"
                className="min-h-[36px] min-w-[34px] px-2 text-xs font-semibold border-l border-border hover:bg-muted transition-colors"
              >
                A+
              </button>
            </div>

            {/* Desktop bookmark icon */}
            <Button
              type="button"
              variant={isCurrentPageBookmarked ? "default" : "outline"}
              size="icon"
              onClick={handleBookmarkCurrentPage}
              aria-label={c.saveCurrentPage}
              title={c.saveCurrentPage}
              className="hidden sm:inline-flex h-10 w-10 shrink-0"
            >
              {isCurrentPageBookmarked ? (
                <BookmarkCheck className="h-4 w-4" />
              ) : (
                <Bookmark className="h-4 w-4 text-primary" />
              )}
            </Button>

            {/* Switch to Study View */}
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden md:inline-flex h-10 px-2.5 gap-1.5 text-muted-foreground hover:text-foreground shrink-0"
            >
              <Link href="/quran">
                <BookOpen className="h-4 w-4" />
                <span className="whitespace-nowrap">{c.studyViewLink}</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Reading Studio (Desktop Sidebar + Authentic Printed Madani Mushaf) */}
      <div
        className={cn(
          "grid gap-5 items-start w-full min-w-0",
          focusMode
            ? "grid-cols-1 max-w-[660px] mx-auto"
            : "grid-cols-1 lg:grid-cols-12"
        )}
      >
        {/* Desktop Persistent 30 Juz / 114 Surahs / Bookmarks Sidebar */}
        {!focusMode && (
          <aside className="hidden lg:flex lg:col-span-4 xl:col-span-3 flex-col rounded-2xl border border-border bg-card p-3.5 h-[calc(100vh-140px)] sticky top-20 shadow-sm min-w-0 overflow-hidden">
            {renderIndexPanelContent()}
          </aside>
        )}

        {/* Dominant Authentic 15-Line Madani Mushaf Page + Controls */}
        <section
          className={cn(
            "flex flex-col items-center w-full min-w-0",
            focusMode ? "col-span-1" : "lg:col-span-8 xl:col-span-9"
          )}
        >
          {/* Pinned Surahs Quick-Jump Strip */}
          {pinnedSurahObjects.length > 0 && (
            <div className="w-full max-w-[620px] mb-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary flex items-center gap-1 shrink-0">
                <Pin className="h-3.5 w-3.5" />
              </span>
              {pinnedSurahObjects.map((s) => {
                const isActive = pageData?.surahsOnPage.some((sp) => sp.number === s.number);
                return (
                  <Button
                    key={`quick-pin-${s.number}`}
                    type="button"
                    size="sm"
                    variant={isActive ? "default" : "outline"}
                    onClick={() => goToPage(s.startPage)}
                    className="h-8 px-2.5 text-xs shrink-0 gap-1"
                  >
                    <span className="font-mono text-[11px] opacity-75">{s.number}.</span>
                    <span>{s.latinName}</span>
                  </Button>
                );
              })}
            </div>
          )}

          {/* THE AUTHENTIC 15-LINE KING FAHD COMPLEX MADANI MUSHAF SHEET */}
          <article
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className={cn(
              "relative w-full max-w-[620px] rounded-xl sm:rounded-2xl overflow-hidden transition-colors duration-200 border",
              isCream &&
                "bg-[#FAF6EB] text-[#171512] border-[#DED5BF] shadow-[0_12px_36px_rgba(30,22,8,0.11)]",
              prefs.paperTheme === "white" &&
                "bg-white text-[#141414] border-neutral-200 shadow-[0_10px_30px_rgba(0,0,0,0.08)]",
              isNight &&
                "bg-[#141311] text-[#F2E9D8] border-[#2C2822] shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
            )}
          >
            {/* Realistic Layered Book-Edge Stacked Pages (exact look from user screenshot!) */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0 bottom-0 w-3 sm:w-5 z-10",
                isEvenPage ? "left-0" : "right-0"
              )}
              style={{
                background: isNight
                  ? isEvenPage
                    ? "linear-gradient(to right, rgba(0,0,0,0.62) 0%, rgba(255,245,220,0.06) 24%, rgba(0,0,0,0.34) 45%, rgba(255,245,220,0.04) 64%, transparent 100%)"
                    : "linear-gradient(to left, rgba(0,0,0,0.62) 0%, rgba(255,245,220,0.06) 24%, rgba(0,0,0,0.34) 45%, rgba(255,245,220,0.04) 64%, transparent 100%)"
                  : isEvenPage
                  ? "linear-gradient(to right, rgba(72,78,88,0.34) 0%, rgba(255,253,248,0.92) 15%, rgba(72,78,88,0.22) 28%, rgba(255,253,248,0.86) 44%, rgba(72,78,88,0.14) 58%, rgba(255,253,248,0.65) 75%, transparent 100%)"
                  : "linear-gradient(to left, rgba(72,78,88,0.34) 0%, rgba(255,253,248,0.92) 15%, rgba(72,78,88,0.22) 28%, rgba(255,253,248,0.86) 44%, rgba(72,78,88,0.14) 58%, rgba(255,253,248,0.65) 75%, transparent 100%)",
              }}
            />

            {/* Soft Inner Binding Spine Gradient on Opposite Side (exact printed book depth!) */}
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute top-0 bottom-0 w-10 sm:w-16 z-0",
                isEvenPage ? "right-0" : "left-0"
              )}
              style={{
                background: isNight
                  ? isEvenPage
                    ? "linear-gradient(to left, rgba(0,0,0,0.45), transparent)"
                    : "linear-gradient(to right, rgba(0,0,0,0.45), transparent)"
                  : isEvenPage
                  ? "linear-gradient(to left, rgba(138,118,82,0.14), rgba(138,118,82,0.04) 45%, transparent)"
                  : "linear-gradient(to right, rgba(138,118,82,0.14), rgba(138,118,82,0.04) 45%, transparent)",
              }}
            />

            {/* Bookmark Ribbon Visual Indicator when current page has a saved Ayah */}
            {isCurrentPageBookmarked && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-8 sm:right-12 w-4 sm:w-5 h-8 sm:h-9 bg-amber-500/90 shadow-sm z-20"
                style={{
                  clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 78%, 0 100%)",
                }}
              />
            )}

            {/* Top Page Header (Exact Screenshot Style: Sure Al-Kahf left · Juz' 15 right) */}
            <header
              className={cn(
                "relative z-10 flex items-center justify-between gap-2 pt-3.5 sm:pt-5 pb-2 text-[13px] sm:text-[15px] font-normal tracking-tight",
                isEvenPage ? "pl-5 pr-4 sm:pl-9 sm:pr-8" : "pl-4 pr-5 sm:pl-8 sm:pr-9",
                isNight ? "text-[#B6AA95]" : "text-[#5C584F]"
              )}
            >
              <span className="truncate">
                {pageData
                  ? `${c.surahPrefix} ${pageData.primarySurah.englishName}`
                  : "—"}
              </span>
              <span className="shrink-0 tabular-nums">
                {c.juzPrefix} {pageData?.juz ?? "—"}
              </span>
            </header>

            {/* Pure 15-Line Printed Madani Mushaf Body */}
            <div
              className={cn(
                "relative z-10 pt-2 pb-3 sm:pt-4 sm:pb-5 flex flex-col justify-between",
                isEvenPage ? "pl-5 pr-3.5 sm:pl-9 sm:pr-8" : "pl-3.5 pr-5 sm:pl-8 sm:pr-9"
              )}
            >
              {loadingPage ? (
                <div className="min-h-[460px] sm:min-h-[620px] flex flex-col items-center justify-center gap-3 py-20">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  <p className="text-xs sm:text-sm opacity-70">{c.loadingPage}</p>
                </div>
              ) : pageError || !pageData ? (
                <div className="min-h-[460px] sm:min-h-[620px] flex flex-col items-center justify-center gap-3 py-20 text-center">
                  <p className="text-sm opacity-80">{pageError || c.errorPage}</p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => goToPage(currentPage)}
                    className="gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>{c.retry}</span>
                  </Button>
                </div>
              ) : pageData.rows.length > 0 ? (
                /* EXACT 15-LINE KING FAHD MADANI MUSHAF RENDERER */
                <div
                  className={cn(
                    "w-full min-h-[460px] sm:min-h-[630px] flex flex-col",
                    currentPage <= 2
                      ? cn(
                          "justify-center my-3 sm:my-5 rounded-xl border p-3 sm:p-6",
                          isNight
                            ? "border-amber-400/35 bg-amber-500/[0.03]"
                            : "border-[#C7B082] bg-[#F6EFE0]/55"
                        )
                      : "justify-between py-1 sm:py-2"
                  )}
                >
                  <div
                    ref={mushafLinesBoxRef}
                    className="w-full flex flex-col justify-between gap-[2px] sm:gap-1 overflow-hidden"
                    style={{
                      fontSize: `${fittedFontPx}px`,
                      lineHeight: currentPage <= 2 ? 2.0 : 1.78,
                    }}
                  >
                    {pageData.rows.map((row) => {
                      if (row.kind === "surah_header") {
                        return (
                          <MadaniSurahHeader
                            key={row.key}
                            surahNameArabic={row.surah.name}
                            revelationType={row.surah.revelationType}
                            numberOfAyahs={row.surah.numberOfAyahs}
                            isNight={isNight}
                          />
                        );
                      }

                      if (row.kind === "bismillah") {
                        return (
                          <p
                            key={row.key}
                            dir="rtl"
                            lang="ar"
                            className={cn(
                              "w-full text-center my-0.5 sm:my-1 leading-relaxed select-none",
                              isNight ? "text-[#F2E9D8]" : "text-[#171512]"
                            )}
                            style={{
                              fontFamily: "var(--font-mushaf), serif",
                              fontSize: `${Math.max(15, Math.round(fittedFontPx * 0.92))}px`,
                            }}
                          >
                            {BISMILLAH_UTHMANI}
                          </p>
                        );
                      }

                      return (
                        <div
                          key={row.key}
                          dir="rtl"
                          lang="ar"
                          data-mushaf-line="true"
                          className={cn(
                            "w-full flex flex-row items-center whitespace-nowrap select-none",
                            row.centered
                              ? "justify-center gap-[0.18em]"
                              : "justify-between"
                          )}
                          style={{
                            fontFamily: useQcfGlyphs
                              ? `"${pageFontFamily}", var(--font-mushaf), serif`
                              : "var(--font-mushaf), serif",
                          }}
                        >
                          {row.words.map((word) => {
                            const parentAyah = ayahByGlobalMap.get(word.globalAyahNumber);
                            const isReciting = activeGlobalAyah === word.globalAyahNumber;
                            const isSelected = selectedAyah?.number === word.globalAyahNumber;
                            const savedEntry = bookmarkByGlobalMap.get(word.globalAyahNumber);
                            const isEndGlyph = word.charType === "end";

                            return (
                              <span
                                key={`${row.key}-${word.id}`}
                                role="button"
                                tabIndex={-1}
                                aria-label={word.textUthmani}
                                onClick={() => {
                                  if (!parentAyah) return;
                                  setSelectedAyah((prev) =>
                                    prev?.number === parentAyah.number ? null : parentAyah
                                  );
                                  setBookmarkNoteDraft("");
                                }}
                                className={cn(
                                  "relative inline-block cursor-pointer rounded-[4px] px-[1px] transition-colors duration-100",
                                  isReciting &&
                                    (isNight
                                      ? "bg-amber-400/25 text-amber-100"
                                      : "bg-[#E8CC86]/60 text-[#120E06]"),
                                  !isReciting &&
                                    isSelected &&
                                    (isNight
                                      ? "bg-amber-400/15"
                                      : "bg-[#EAD7AA]/60"),
                                  !isReciting &&
                                    !isSelected &&
                                    (isNight
                                      ? "hover:bg-white/[0.06]"
                                      : "hover:bg-[#E7D8B7]/45")
                                )}
                              >
                                {useQcfGlyphs ? (
                                  word.codeV1
                                ) : isEndGlyph ? (
                                  <FallbackAyahNumber
                                    numberInSurah={word.ayahNumberInSurah}
                                    isNight={isNight}
                                  />
                                ) : (
                                  word.textUthmani
                                )}
                                {isEndGlyph && savedEntry && (
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      "absolute top-0.5 right-0 w-1.5 h-1.5 rounded-full ring-1 ring-white dark:ring-black",
                                      savedEntry.isFavorite ? "bg-rose-500" : "bg-amber-500"
                                    )}
                                  />
                                )}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Graceful Fallback Renderer ONLY if Quran.com API is unreachable */
                <div className="min-h-[460px] sm:min-h-[620px] flex flex-col justify-start py-2">
                  {fallbackSurahRuns.map((run) => (
                    <div key={`${run.surah.number}-${run.ayahs[0]?.number}`} className="mb-3">
                      {run.startsOnPage && (
                        <>
                          <MadaniSurahHeader
                            surahNameArabic={run.surah.name}
                            revelationType={run.surah.revelationType}
                            numberOfAyahs={run.surah.numberOfAyahs}
                            isNight={isNight}
                          />
                          {run.surah.number !== 1 && run.surah.number !== 9 && (
                            <p
                              dir="rtl"
                              className="text-center my-2 text-xl sm:text-2xl"
                              style={{ fontFamily: "var(--font-mushaf), serif" }}
                            >
                              {BISMILLAH_UTHMANI}
                            </p>
                          )}
                        </>
                      )}
                      <div
                        dir="rtl"
                        lang="ar"
                        className="text-justify text-xl sm:text-2xl leading-[2.35]"
                        style={{
                          fontFamily: "var(--font-mushaf), serif",
                          textAlignLast: "center",
                        }}
                      >
                        {run.ayahs.map((ayah) => (
                          <span
                            key={ayah.number}
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              setSelectedAyah((prev) =>
                                prev?.number === ayah.number ? null : ayah
                              )
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedAyah((prev) =>
                                  prev?.number === ayah.number ? null : ayah
                                );
                              }
                            }}
                            className="cursor-pointer rounded px-0.5 hover:bg-primary/15"
                          >
                            {ayah.text}
                            <FallbackAyahNumber
                              numberInSurah={ayah.numberInSurah}
                              isNight={isNight}
                            />{" "}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Bottom Centered Mushaf Page Number (Exact Screenshot Style: 294) */}
              <footer
                className={cn(
                  "pt-4 sm:pt-5 pb-0.5 text-center text-[13px] sm:text-[15px] tabular-nums select-none",
                  isNight ? "text-[#B6AA95]" : "text-[#5C584F]"
                )}
              >
                <span>{currentPage}</span>
              </footer>
            </div>
          </article>

          {/* Subtle Tap Instruction Caption */}
          <p className="text-[11px] sm:text-xs text-muted-foreground mt-2 text-center px-2 max-w-[620px]">
            {c.tapHint}
          </p>

          {/* Contextual Tapped Ayah Action Card (15-Language Translation, Qari Audio, Save, Favorite, Pin & Reminder) */}
          {selectedAyah && (() => {
            const selectedSaved = bookmarkByGlobalMap.get(selectedAyah.number);
            const isSelectedSaved = Boolean(selectedSaved);
            const isSelectedFav = Boolean(selectedSaved?.isFavorite);
            const isSelectedPinned = Boolean(selectedSaved?.isPinned);
            const reminderHref = `/reminders?category=quran&title=${encodeURIComponent(
              `${c.surahPrefix} ${selectedAyah.surah.englishName} (${selectedAyah.surah.number}:${selectedAyah.numberInSurah})`
            )}&path=${encodeURIComponent(`/quran/mushaf?page=${selectedAyah.page}`)}`;

            return (
              <div className="w-full max-w-[620px] mt-3 rounded-2xl border border-primary/40 bg-card p-3.5 sm:p-5 shadow-md space-y-3 overflow-hidden">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm sm:text-base font-semibold text-foreground truncate">
                      {c.surahPrefix} {selectedAyah.surah.englishName} · {c.ayahWord}{" "}
                      {selectedAyah.numberInSurah}
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {c.juzPrefix} {selectedAyah.juz} · {c.pageLabel} {selectedAyah.page}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedAyah(null)}
                    aria-label="Close"
                    className="h-9 w-9 shrink-0"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {/* On-Demand Multi-Language Ayah Translation Box */}
                <div className="rounded-xl border border-border/80 bg-background/70 p-3 space-y-2.5 overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary flex items-center gap-1.5 shrink-0">
                      <Languages className="h-3.5 w-3.5" />
                      <span>{c.translationLabel}</span>
                    </span>
                    <Select
                      value={prefs.translationEdition}
                      onValueChange={(val) => updatePrefs({ translationEdition: val })}
                    >
                      <SelectTrigger
                        aria-label={c.translationLabel}
                        className="h-9 text-xs w-full sm:w-[240px] min-w-0"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="max-h-72">
                        {MUSHAF_TRANSLATION_EDITIONS.map((ed) => (
                          <SelectItem key={ed.id} value={ed.id}>
                            {langKey === "de" ? ed.labelDe : ed.labelEn}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {translationLoading ? (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-primary shrink-0" />
                      <span>{c.translationLoading}</span>
                    </div>
                  ) : translationError ? (
                    <div className="flex items-center justify-between gap-2 py-1">
                      <span className="text-xs text-destructive">{c.translationError}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setTranslationReloadKey((k) => k + 1)}
                        className="h-7 px-2.5 text-xs gap-1 shrink-0"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>{c.retry}</span>
                      </Button>
                    </div>
                  ) : (
                    <p
                      dir={selectedTranslationEdition.rtl ? "rtl" : "ltr"}
                      className={cn(
                        "text-sm sm:text-[15px] text-foreground leading-relaxed break-words",
                        selectedTranslationEdition.rtl &&
                          "text-right font-quranic text-base sm:text-lg"
                      )}
                    >
                      {ayahTranslation}
                    </p>
                  )}
                </div>

                {/* Clean Zero-Overflow Mobile 2-Column / Desktop Flex Action Grid */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      repeatCounterRef.current = 0;
                      playAyahOnCurrentPage(selectedAyah);
                    }}
                    className="min-h-[40px] px-2.5 gap-1.5 text-xs font-semibold col-span-2 sm:col-span-1"
                  >
                    <Play className="h-3.5 w-3.5 fill-current shrink-0" />
                    <span className="truncate">{c.playFromAyah}</span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={isSelectedSaved ? "secondary" : "outline"}
                    onClick={() => toggleBookmarkForAyah(selectedAyah, bookmarkNoteDraft)}
                    className="min-h-[40px] px-2.5 gap-1.5 text-xs"
                  >
                    {isSelectedSaved ? (
                      <BookmarkCheck className="h-3.5 w-3.5 text-primary shrink-0" />
                    ) : (
                      <Bookmark className="h-3.5 w-3.5 text-primary shrink-0" />
                    )}
                    <span className="truncate">
                      {isSelectedSaved ? c.bookmarkedAyah : c.bookmarkAyah}
                    </span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={isSelectedFav ? "secondary" : "outline"}
                    onClick={() => toggleFavoriteForAyah(selectedAyah)}
                    className="min-h-[40px] px-2.5 gap-1.5 text-xs"
                  >
                    <Heart
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        isSelectedFav ? "text-rose-500 fill-current" : "text-rose-500"
                      )}
                    />
                    <span className="truncate">
                      {isSelectedFav ? c.favoritedAyah : c.favoriteAyah}
                    </span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={isSelectedPinned ? "secondary" : "outline"}
                    onClick={() => togglePinForAyah(selectedAyah)}
                    className="min-h-[40px] px-2.5 gap-1.5 text-xs"
                  >
                    <Pin
                      className={cn(
                        "h-3.5 w-3.5 text-primary shrink-0",
                        isSelectedPinned && "fill-current"
                      )}
                    />
                    <span className="truncate">
                      {isSelectedPinned ? c.pinnedAyah : c.pinAyah}
                    </span>
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopyAyah(selectedAyah)}
                    className="min-h-[40px] px-2.5 gap-1.5 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{c.copyArabic}</span>
                  </Button>

                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="min-h-[40px] px-2.5 gap-1.5 text-xs"
                  >
                    <Link href={reminderHref}>
                      <BellPlus className="h-3.5 w-3.5 text-primary shrink-0" />
                      <span className="truncate">{c.scheduleReminder}</span>
                    </Link>
                  </Button>
                </div>

                {/* Optional Personal Bookmark Note Input */}
                <div className="flex items-center gap-2 min-w-0">
                  <Input
                    value={bookmarkNoteDraft}
                    onChange={(e) => setBookmarkNoteDraft(e.target.value)}
                    placeholder={c.notePlaceholder}
                    className="h-9 text-xs min-w-0 flex-1"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!bookmarkNoteDraft.trim()}
                    onClick={() => toggleBookmarkForAyah(selectedAyah, bookmarkNoteDraft)}
                    className="h-9 px-3 text-xs shrink-0"
                  >
                    {c.saveNoteBtn}
                  </Button>
                </div>
              </div>
            );
          })()}

          {/* Integrated Qari Audio Player & Page-Turn Control Deck (100% Zero Mobile Overflow) */}
          <div className="w-full max-w-[620px] mt-3.5 rounded-2xl border border-border bg-card p-3 sm:p-4 shadow-sm space-y-3 overflow-hidden">
            {/* Row 1: Beloved Qari Reciter Selector + Repeat + Speed */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <Volume2 className="h-4 w-4 text-primary shrink-0" />
                <Select value={prefs.reciterId} onValueChange={handleReciterChange}>
                  <SelectTrigger
                    aria-label={c.reciterLabel}
                    className="h-10 text-xs sm:text-sm flex-1 min-w-0"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-72">
                    {MUSHAF_RECITERS.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.nameLatin} — {r.nameArabic}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-end gap-1.5 shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const order = [0.75, 1, 1.25];
                    const next =
                      order[(order.indexOf(prefs.playbackRate) + 1) % order.length];
                    updatePrefs({ playbackRate: next });
                  }}
                  className="h-9 sm:h-10 px-2.5 text-xs font-mono tabular-nums"
                  title="Playback speed"
                >
                  {prefs.playbackRate}×
                </Button>

                <Button
                  type="button"
                  variant={prefs.repeatCount === 1 ? "outline" : "secondary"}
                  size="sm"
                  onClick={() => {
                    const order: Array<1 | 3 | 0> = [1, 3, 0];
                    const next =
                      order[(order.indexOf(prefs.repeatCount) + 1) % order.length];
                    repeatCounterRef.current = 0;
                    updatePrefs({ repeatCount: next });
                  }}
                  className="h-9 sm:h-10 px-2.5 text-xs gap-1 font-mono"
                  title="Repeat Ayah"
                >
                  <Repeat className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>
                    {prefs.repeatCount === 1
                      ? c.repeatOff
                      : prefs.repeatCount === 3
                      ? c.repeat3
                      : c.repeatInf}
                  </span>
                </Button>
              </div>
            </div>

            {/* Row 2: Page Turn (Next/Prev) + Center Audio Transport (Always fits 320px+ screens!) */}
            <div className="grid grid-cols-[auto_1fr_auto] items-center gap-1.5 sm:gap-2 pt-2.5 border-t border-border/60">
              {/* Next Page (Left side — authentic Arabic RTL Mushaf page flow) */}
              <Button
                type="button"
                variant="outline"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= TOTAL_MUSHAF_PAGES}
                className="min-h-[42px] px-2 sm:px-3.5 gap-1 text-xs sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">{c.nextPage}</span>
              </Button>

              {/* Center Audio Transport Controls */}
              <div className="flex items-center justify-center gap-0.5 sm:gap-1.5 min-w-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleStepAyah(-1)}
                  disabled={!pageData}
                  aria-label="Previous Ayah"
                  className="h-9 w-9 sm:h-10 sm:w-10 shrink-0"
                >
                  <SkipBack className="h-4 w-4" />
                </Button>

                <Button
                  type="button"
                  onClick={handleTogglePlayPause}
                  disabled={!pageData || loadingPage}
                  className="min-h-[42px] px-3 sm:px-5 rounded-full font-semibold gap-1.5 min-w-0"
                >
                  {audioLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin shrink-0" />
                  ) : isPlaying ? (
                    <Pause className="h-4 w-4 fill-current shrink-0" />
                  ) : (
                    <Play className="h-4 w-4 fill-current shrink-0" />
                  )}
                  <span className="whitespace-nowrap text-xs sm:text-sm truncate">
                    {isPlaying
                      ? activeAyahObj
                        ? `${activeAyahObj.surah.number}:${activeAyahObj.numberInSurah}`
                        : c.pause
                      : c.playPage}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleStepAyah(1)}
                  disabled={!pageData}
                  aria-label="Next Ayah"
                  className="h-9 w-9 sm:h-10 sm:w-10 shrink-0"
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>

              {/* Previous Page (Right side — authentic Arabic RTL Mushaf page flow) */}
              <Button
                type="button"
                variant="outline"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="min-h-[42px] px-2 sm:px-3.5 gap-1 text-xs sm:text-sm"
              >
                <span className="whitespace-nowrap">{c.prevPage}</span>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </Button>
            </div>
          </div>
        </section>
      </div>

      {/* Mobile Navigation Sheet (30 Juz, 114 Surahs, Saved Bookmarks) */}
      <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
        <SheetContent
          side="left"
          className="w-[92vw] max-w-sm flex flex-col p-3.5 overflow-x-hidden"
        >
          <SheetHeader className="text-left pb-2">
            <SheetTitle className="text-base font-bold text-primary truncate">
              {c.pageTitle}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {c.pageLabel} {currentPage} {c.ofPages}
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 min-h-0 mt-1 overflow-hidden">
            {renderIndexPanelContent()}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
