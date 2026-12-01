"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { useLanguage } from "@/components/language-provider";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Flame,
  Volume2,
  VolumeX,
  Smartphone,
  SmartphoneNfc,
  RotateCcw,
  Plus,
  Check,
  CheckCircle2,
  Sparkles,
  Info,
  Trash2,
  ChevronRight,
  Sun,
  Moon,
  HeartHandshake,
  Layers,
  Sparkle,
  BookmarkPlus,
  HelpCircle,
  Maximize2,
  Minimize2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PRESCRIBED_ADHKAR,
  getAllDhikrDefinitions,
  getStoredCustomAdhkarList,
  saveStoredCustomAdhkarList,
  getDhikrAudioEnabled,
  setDhikrAudioEnabled,
  getDhikrHapticEnabled,
  setDhikrHapticEnabled,
  playTactileClick,
  playCompletionChime,
  triggerTactileHaptic,
  getStoredStreakStats,
  updateStreakOnRepetition,
  type DhikrCategory,
  type DhikrDefinition,
  type DhikrStreakStats,
} from "@/lib/dhikr-tracker-service";
import {
  getTodayDateKey,
  getLocalDailyDhikrRecord,
  saveDailyDhikrProgress,
  subscribeToDailyDhikrProgress,
  recalculateRecord,
  type DailyDhikrRecord,
  type DailyDhikrItem,
} from "@/lib/dhikr-progress";

const content = {
  de: {
    title: "Täglicher Adhkar & Dhikr Tracker",
    subtitle:
      "Vollständige Sammlung authentischer Morgen-, Abend- und Gebets-Adhkar mit haptischem Zähler, Zielen und Streak-Tracking.",
    streakLabel: "Tage-Streak",
    streakSub: "Aufeinanderfolgende Tage mit Dhikr",
    totalRepetitions: "Wiederholungen heute",
    completedGoals: "Erreichte Ziele",
    overallCompletion: "Tagesfortschritt",
    soundEnabled: "Ton an",
    soundDisabled: "Ton stumm",
    hapticEnabled: "Vibration an",
    hapticDisabled: "Vibration aus",
    fullscreenEnter: "Vollbild",
    fullscreenExit: "Vollbild beenden",
    fullscreenHint: "Ablenkungsfreier Fokusmodus",
    spacebarHint: "Tipp: Drücke die Leertaste zum schnellen Zählen",
    targetReached: "Alhamdulillah! Tagesziel erreicht!",
    resetConfirmTitle: "Zähler zurücksetzen?",
    resetTodayAll: "Heutige Zähler zurücksetzen",
    resetItem: "Diesen Zähler auf 0 setzen",
    addCustom: "Eigenes Dhikr anlegen",
    dialogTitle: "Eigenes Dhikr hinzufügen",
    dialogDesc:
      "Füge dein persönliches Bittgebet mit individuellem Tagesziel hinzu.",
    titleLabel: "Titel / Name",
    titlePlaceholder: "z. B. Ya Hayyu Ya Qayyum",
    arabicLabel: "Arabischer Text (optional)",
    arabicPlaceholder: "يَا حَيُّ يَا قَيُّومُ",
    translitLabel: "Transliteration (optional)",
    translitPlaceholder: "Ya Hayyu Ya Qayyum",
    meaningLabel: "Bedeutung / Übersetzung",
    meaningPlaceholder: "O Ewiglebender, o Beständiger...",
    benefitLabel: "Nutzen / Hadith-Quelle (optional)",
    benefitPlaceholder: "z. B. Sunan at-Tirmidhi",
    targetLabel: "Tagesziel (Wiederholungen)",
    saveButton: "Dhikr speichern",
    cancelButton: "Abbrechen",
    deleteItem: "Entfernen",
    categories: {
      all: "Alle Adhkar",
      post_prayer: "Nach dem Gebet",
      morning: "Morgen-Adhkar",
      evening: "Abend-Adhkar",
      daily_praises: "Tägliche Lobpreisung",
      custom: "Eigene Adhkar",
    },
    virtueTitle: "Nutzen",
    viewVirtue: "Anzeigen",
    hideVirtue: "Ausblenden",
    countStepPlus1: "+1",
    countStepPlus5: "+5",
    countStepPlus10: "+10",
    allDoneToday: "Alle Ziele in dieser Kategorie erreicht! Möge Allah es annehmen.",
    fajrMaghribNoticeTitle: "2 Ausnahmen nach Fajr & Maghrib",
    fajrMaghribNoticeText:
      "1) Die drei Schutzsuren (Al-Ikhlas, Al-Falaq, An-Nas) werden nach Fajr & Maghrib je 3x statt 1x rezitiert. 2) Der Tahlil mit „Yuhyi wa Yumit“ wird speziell 10x nach Fajr & Maghrib gesprochen (plus 1x das Bittgebet um nützliches Wissen nach Fajr).",
  },
  en: {
    title: "Daily Adhkar & Dhikr Tracker",
    subtitle:
      "Authentic collection of post-prayer, morning, and evening remembrances with tactile counter, targets, and streaks.",
    streakLabel: "Day Streak",
    streakSub: "Consecutive days with Dhikr",
    totalRepetitions: "Repetitions today",
    completedGoals: "Completed Goals",
    overallCompletion: "Daily Progress",
    soundEnabled: "Sound on",
    soundDisabled: "Sound muted",
    hapticEnabled: "Haptics on",
    hapticDisabled: "Haptics off",
    fullscreenEnter: "Fullscreen",
    fullscreenExit: "Exit Fullscreen",
    fullscreenHint: "Distraction-free focus mode",
    spacebarHint: "Tip: Press Spacebar to count quickly",
    targetReached: "Alhamdulillah! Target reached!",
    resetConfirmTitle: "Reset counter?",
    resetTodayAll: "Reset all counts for today",
    resetItem: "Reset this counter to 0",
    addCustom: "Add Custom Dhikr",
    dialogTitle: "Add Custom Dhikr",
    dialogDesc:
      "Add your personal supplication with a personalized daily target.",
    titleLabel: "Title / Name",
    titlePlaceholder: "e.g. Ya Hayyu Ya Qayyum",
    arabicLabel: "Arabic text (optional)",
    arabicPlaceholder: "يَا حَيُّ يَا قَيُّومُ",
    translitLabel: "Transliteration (optional)",
    translitPlaceholder: "Ya Hayyu Ya Qayyum",
    meaningLabel: "Meaning / Translation",
    meaningPlaceholder: "O Ever-Living, O Sustainer...",
    benefitLabel: "Virtue / Hadith Reference (optional)",
    benefitPlaceholder: "e.g. Sunan at-Tirmidhi",
    targetLabel: "Daily Target (Count)",
    saveButton: "Save Dhikr",
    cancelButton: "Cancel",
    deleteItem: "Delete",
    categories: {
      all: "All Adhkar",
      post_prayer: "Post-Prayer",
      morning: "Morning Adhkar",
      evening: "Evening Adhkar",
      daily_praises: "Daily Praises",
      custom: "Custom Adhkar",
    },
    virtueTitle: "Virtue",
    viewVirtue: "Show",
    hideVirtue: "Hide",
    countStepPlus1: "+1",
    countStepPlus5: "+5",
    countStepPlus10: "+10",
    allDoneToday: "All targets in this category achieved! May Allah accept.",
    fajrMaghribNoticeTitle: "2 Exceptions After Fajr & Maghrib",
    fajrMaghribNoticeText:
      "1) The three protective Surahs (Al-Ikhlas, Al-Falaq, An-Nas) are recited 3x instead of 1x after Fajr & Maghrib. 2) The Tahlil with 'Yuhyi wa Yumit' is recited 10x specifically after Fajr & Maghrib (plus 1x the supplication for beneficial knowledge after Fajr).",
  },
};

const CATEGORY_ICONS: Record<DhikrCategory, React.ElementType> = {
  all: Layers,
  post_prayer: HeartHandshake,
  morning: Sun,
  evening: Moon,
  daily_praises: Sparkle,
  custom: BookmarkPlus,
};

export function DhikrTracker() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = content[langKey];
  const [user] = useAuthState(auth);

  // Hydration-safe initial state
  const [mounted, setMounted] = useState(false);
  const [dateKey, setDateKey] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<DhikrCategory>("post_prayer");
  const [activeItemId, setActiveItemId] = useState<string>("post_prayer_istighfar");
  const [showVirtueDetails, setShowVirtueDetails] = useState(false);

  // Audio, Haptic & Fullscreen state
  const [soundOn, setSoundOn] = useState(true);
  const [hapticOn, setHapticOn] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFallbackFullscreen, setIsFallbackFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Daily records and counts
  const [record, setRecord] = useState<DailyDhikrRecord>(() =>
    recalculateRecord("", [])
  );
  const [customList, setCustomList] = useState<DhikrDefinition[]>([]);
  const [streakStats, setStreakStats] = useState<DhikrStreakStats>({
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: "",
    totalRepetitionsToday: 0,
    completedGoalsToday: 0,
    totalGoalsToday: 0,
    streakDaysList: [],
    totalAllTimeRepetitions: 0,
  });

  // Modal State
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newArabic, setNewArabic] = useState("");
  const [newTranslit, setNewTranslit] = useState("");
  const [newMeaning, setNewMeaning] = useState("");
  const [newBenefit, setNewBenefit] = useState("");
  const [newTarget, setNewTarget] = useState("33");

  // Mount effect
  useEffect(() => {
    setMounted(true);
    const today = getTodayDateKey();
    setDateKey(today);
    setSoundOn(getDhikrAudioEnabled());
    setHapticOn(getDhikrHapticEnabled());
    setCustomList(getStoredCustomAdhkarList());
    setStreakStats((prev) => ({
      ...prev,
      ...getStoredStreakStats(),
    }));
  }, []);

  // Subscribe to cloud / local progress
  useEffect(() => {
    if (!dateKey) return;
    const unsub = subscribeToDailyDhikrProgress(user?.uid, dateKey, (updated) => {
      setRecord(updated);
    });
    return () => unsub();
  }, [user?.uid, dateKey]);

  // Combined definitions
  const allDefinitions = useMemo(() => {
    return [...PRESCRIBED_ADHKAR, ...customList];
  }, [customList]);

  // Build items with current counts
  const itemsWithCounts = useMemo(() => {
    const countMap = new Map<string, number>();
    record.items.forEach((item) => {
      countMap.set(item.id, item.count);
    });

    return allDefinitions.map((def) => {
      const count = countMap.get(def.id) ?? 0;
      return {
        ...def,
        count,
      };
    });
  }, [allDefinitions, record.items]);

  // Filtered by selected category
  const filteredItems = useMemo(() => {
    if (selectedCategory === "all") return itemsWithCounts;
    return itemsWithCounts.filter((item) => item.category === selectedCategory);
  }, [itemsWithCounts, selectedCategory]);

  // Current active item
  const activeItem = useMemo(() => {
    const found = itemsWithCounts.find((item) => item.id === activeItemId);
    return found || itemsWithCounts[0] || PRESCRIBED_ADHKAR[0];
  }, [itemsWithCounts, activeItemId]);

  // Global daily statistics
  const stats = useMemo(() => {
    const totalReps = itemsWithCounts.reduce((acc, curr) => acc + curr.count, 0);
    const completedGoals = itemsWithCounts.filter(
      (item) => item.count >= item.target
    ).length;
    const totalGoals = itemsWithCounts.length;
    const completionPct =
      totalGoals > 0 ? Math.min(100, Math.round((completedGoals / totalGoals) * 100)) : 0;

    return {
      totalReps,
      completedGoals,
      totalGoals,
      completionPct,
    };
  }, [itemsWithCounts]);

  // Save changes
  const persistCounts = useCallback(
    async (targetId: string, nextCount: number) => {
      const targetDate = dateKey || getTodayDateKey();

      // Ensure item is present in record
      const existing = record.items.find((i) => i.id === targetId);
      const def = allDefinitions.find((d) => d.id === targetId);

      let nextItems: DailyDhikrItem[];
      if (existing) {
        nextItems = record.items.map((i) =>
          i.id === targetId ? { ...i, count: nextCount } : i
        );
      } else if (def) {
        const newItem: DailyDhikrItem = {
          id: def.id,
          titleDe: def.titleDe,
          titleEn: def.titleEn,
          arabic: def.arabic,
          transliteration: def.transliteration,
          target: def.target,
          count: nextCount,
          isCustom: Boolean(def.isCustom),
        };
        nextItems = [...record.items, newItem];
      } else {
        nextItems = record.items;
      }

      const updatedRecord = recalculateRecord(targetDate, nextItems);
      setRecord(updatedRecord);
      try {
        await saveDailyDhikrProgress(user?.uid, updatedRecord);
      } catch (error) {
        console.warn("Unable to save dhikr progress:", error);
      }
    },
    [dateKey, record.items, allDefinitions, user?.uid]
  );

  // Increment handle with mobile haptic feedback (navigator.vibrate)
  const handleIncrement = useCallback(
    (delta: number = 1) => {
      if (!activeItem) return;

      const oldCount = activeItem.count;
      const newCount = oldCount + delta;
      const reachedGoalNow = oldCount < activeItem.target && newCount >= activeItem.target;

      // Audio and mobile haptic feedback via navigator.vibrate
      playTactileClick();
      if (reachedGoalNow) {
        playCompletionChime();
        if (hapticOn && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          try {
            navigator.vibrate([40, 60, 80]);
          } catch {
            // Ignore haptic restrictions
          }
        } else {
          triggerTactileHaptic("complete");
        }
      } else if (hapticOn && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        try {
          navigator.vibrate(25);
        } catch {
          // Ignore haptic restrictions
        }
      } else {
        triggerTactileHaptic("click");
      }

      persistCounts(activeItem.id, newCount);

      // Update consecutive streak stats
      const updatedStreak = updateStreakOnRepetition(delta);
      if (updatedStreak) {
        setStreakStats((prev) => ({
          ...prev,
          ...updatedStreak,
        }));
      }
    },
    [activeItem, hapticOn, persistCounts]
  );

  // Reset current active item
  const handleResetCurrent = useCallback(() => {
    if (!activeItem) return;
    triggerTactileHaptic("reset");
    persistCounts(activeItem.id, 0);
  }, [activeItem, persistCounts]);

  // Reset all today
  const handleResetAllToday = useCallback(async () => {
    triggerTactileHaptic("reset");
    const targetDate = dateKey || getTodayDateKey();
    const cleared = record.items.map((item) => ({ ...item, count: 0 }));
    const updated = recalculateRecord(targetDate, cleared);
    setRecord(updated);
    try {
      await saveDailyDhikrProgress(user?.uid, updated);
    } catch (error) {
      console.warn("Unable to reset dhikr progress:", error);
    }
  }, [dateKey, record.items, user?.uid]);

  // Keyboard navigation (Spacebar to count)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        const activeEl = document.activeElement;
        const isInput =
          activeEl?.tagName === "INPUT" ||
          activeEl?.tagName === "TEXTAREA" ||
          activeEl?.getAttribute("contenteditable") === "true";

        if (!isInput) {
          e.preventDefault();
          handleIncrement(1);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleIncrement]);

  // Add custom Dhikr
  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const parsedTarget = Math.max(1, Math.min(10000, Number(newTarget) || 33));
    const customDef: DhikrDefinition = {
      id: `custom_${Date.now()}`,
      category: "custom",
      titleDe: newTitle.trim(),
      titleEn: newTitle.trim(),
      arabic: newArabic.trim(),
      transliteration: newTranslit.trim(),
      meaningDe: newMeaning.trim() || newTitle.trim(),
      meaningEn: newMeaning.trim() || newTitle.trim(),
      benefitDe: newBenefit.trim(),
      benefitEn: newBenefit.trim(),
      target: parsedTarget,
      isCustom: true,
    };

    const nextCustom = [...customList, customDef];
    setCustomList(nextCustom);
    saveStoredCustomAdhkarList(nextCustom);

    setActiveItemId(customDef.id);
    setSelectedCategory("custom");

    // Reset modal form
    setNewTitle("");
    setNewArabic("");
    setNewTranslit("");
    setNewMeaning("");
    setNewBenefit("");
    setNewTarget("33");
    setIsDialogOpen(false);
  };

  // Delete custom Dhikr
  const handleDeleteCustom = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const nextCustom = customList.filter((item) => item.id !== id);
    setCustomList(nextCustom);
    saveStoredCustomAdhkarList(nextCustom);

    if (activeItemId === id) {
      setActiveItemId(PRESCRIBED_ADHKAR[0].id);
    }
  };

  // Toggle sound
  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setDhikrAudioEnabled(next);
  };

  // Toggle haptics
  const handleToggleHaptic = () => {
    const next = !hapticOn;
    setHapticOn(next);
    setDhikrHapticEnabled(next);
    if (next && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(25);
      } catch {
        // Ignore haptic restrictions
      }
    }
  };

  // Sync browser Fullscreen API state
  useEffect(() => {
    const handleFullscreenChange = () => {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      const fsEl = document.fullscreenElement || doc.webkitFullscreenElement;
      const active = Boolean(fsEl && fsEl === containerRef.current);
      setIsFullscreen(active);
      if (!active) {
        setIsFallbackFullscreen(false);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Allow Escape key to leave CSS fallback fullscreen mode
  useEffect(() => {
    if (!isFallbackFullscreen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFallbackFullscreen(false);
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [isFallbackFullscreen]);

  // Toggle Fullscreen API on #dhikr-tracker-container (with safe viewport fallback)
  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current as
      | (HTMLDivElement & { webkitRequestFullscreen?: () => Promise<void> | void })
      | null;
    if (!el) return;

    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };

    const nativeFullscreenEl = document.fullscreenElement || doc.webkitFullscreenElement;

    if (nativeFullscreenEl) {
      try {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } catch {
        // Fallback below
      }
      setIsFullscreen(false);
      setIsFallbackFullscreen(false);
      return;
    }

    if (isFallbackFullscreen) {
      setIsFallbackFullscreen(false);
      setIsFullscreen(false);
      return;
    }

    try {
      if (el.requestFullscreen) {
        await el.requestFullscreen();
        setIsFullscreen(true);
        return;
      }
      if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
        setIsFullscreen(true);
        return;
      }
    } catch {
      // Fullscreen API unavailable or blocked (e.g. iOS Safari / restricted iframe)
    }

    // Distraction-free full-viewport fallback
    setIsFallbackFullscreen(true);
    setIsFullscreen(true);
  }, [isFallbackFullscreen]);

  // Compute circular SVG progress ring metrics
  const activePercentage = Math.min(
    100,
    Math.round((activeItem.count / (activeItem.target || 1)) * 100)
  );
  const isGoalReached = activeItem.count >= activeItem.target;
  const radius = 96;
  const stroke = 12;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (activePercentage / 100) * circumference;

  const activeTitle = langKey === "de" ? activeItem.titleDe : activeItem.titleEn;
  const activeMeaning = langKey === "de" ? activeItem.meaningDe : activeItem.meaningEn;
  const activeBenefit = langKey === "de" ? activeItem.benefitDe : activeItem.benefitEn;
  const activePrayerNote = langKey === "de" ? activeItem.prayerNoteDe : activeItem.prayerNoteEn;

  if (!mounted) {
    return (
      <Card className="p-8 border-border shadow-sm">
        <div className="h-96 w-full animate-pulse rounded-lg bg-muted/30" />
      </Card>
    );
  }

  const isExpanded = isFullscreen || isFallbackFullscreen;

  return (
    <div
      id="dhikr-tracker-container"
      ref={containerRef}
      className={cn(
        "space-y-8 transition-colors",
        isExpanded &&
          "bg-background text-foreground overflow-y-auto p-4 sm:p-8 flex flex-col justify-start min-h-screen w-full",
        isFallbackFullscreen && "fixed inset-0 z-50 h-screen w-screen"
      )}
    >
      {/* 1. Header & Daily Streaks Banner */}
      <Card
        className={cn(
          "border-border shadow-sm overflow-hidden bg-gradient-to-br from-card via-card to-primary/5",
          isExpanded && "max-w-5xl w-full mx-auto"
        )}
      >
        <CardContent className={cn(isExpanded ? "p-4" : "p-6")}>
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-6">
            <div className="space-y-1">
              <h2 className={cn("font-bold tracking-tight text-foreground", isExpanded ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl")}>
                {c.title}
              </h2>
              {isExpanded ? (
                <p className="text-xs text-muted-foreground">{c.fullscreenHint}</p>
              ) : (
                <p className="text-sm sm:text-base text-muted-foreground max-w-2xl">
                  {c.subtitle}
                </p>
              )}
            </div>

            {/* Controls & Badges */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant={soundOn ? "secondary" : "outline"}
                size="sm"
                onClick={handleToggleSound}
                className="gap-1.5 h-9"
                title={soundOn ? c.soundEnabled : c.soundDisabled}
              >
                {soundOn ? (
                  <Volume2 className="h-4 w-4 text-primary" />
                ) : (
                  <VolumeX className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-xs hidden sm:inline">
                  {soundOn ? c.soundEnabled : c.soundDisabled}
                </span>
              </Button>

              <Button
                variant={hapticOn ? "secondary" : "outline"}
                size="sm"
                onClick={handleToggleHaptic}
                className="gap-1.5 h-9"
                title={hapticOn ? c.hapticEnabled : c.hapticDisabled}
              >
                {hapticOn ? (
                  <Smartphone className="h-4 w-4 text-primary" />
                ) : (
                  <SmartphoneNfc className="h-4 w-4 text-muted-foreground" />
                )}
                <span className="text-xs hidden sm:inline">
                  {hapticOn ? c.hapticEnabled : c.hapticDisabled}
                </span>
              </Button>

              <Button
                type="button"
                variant={isExpanded ? "secondary" : "outline"}
                size="sm"
                onClick={handleToggleFullscreen}
                className="gap-1.5 h-9"
                title={isExpanded ? c.fullscreenExit : c.fullscreenEnter}
                aria-label={isExpanded ? c.fullscreenExit : c.fullscreenEnter}
                aria-pressed={isExpanded}
              >
                {isExpanded ? (
                  <Minimize2 className="h-4 w-4 text-primary" />
                ) : (
                  <Maximize2 className="h-4 w-4 text-primary" />
                )}
                <span className="text-xs">
                  {isExpanded ? c.fullscreenExit : c.fullscreenEnter}
                </span>
              </Button>

              {!isExpanded && (
              <>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1.5 h-9 bg-primary text-primary-foreground shadow-sm">
                    <Plus className="h-4 w-4" />
                    <span className="text-xs font-semibold">{c.addCustom}</span>
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>{c.dialogTitle}</DialogTitle>
                    <DialogDescription>{c.dialogDesc}</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleCreateCustom} className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-title">{c.titleLabel} *</Label>
                      <Input
                        id="custom-title"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder={c.titlePlaceholder}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-arabic">{c.arabicLabel}</Label>
                      <Input
                        id="custom-arabic"
                        dir="rtl"
                        value={newArabic}
                        onChange={(e) => setNewArabic(e.target.value)}
                        placeholder={c.arabicPlaceholder}
                        className="text-right font-quranic text-lg"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-translit">{c.translitLabel}</Label>
                      <Input
                        id="custom-translit"
                        value={newTranslit}
                        onChange={(e) => setNewTranslit(e.target.value)}
                        placeholder={c.translitPlaceholder}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-meaning">{c.meaningLabel}</Label>
                      <Input
                        id="custom-meaning"
                        value={newMeaning}
                        onChange={(e) => setNewMeaning(e.target.value)}
                        placeholder={c.meaningPlaceholder}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-benefit">{c.benefitLabel}</Label>
                      <Input
                        id="custom-benefit"
                        value={newBenefit}
                        onChange={(e) => setNewBenefit(e.target.value)}
                        placeholder={c.benefitPlaceholder}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="custom-target">{c.targetLabel}</Label>
                      <Input
                        id="custom-target"
                        type="number"
                        min="1"
                        max="10000"
                        value={newTarget}
                        onChange={(e) => setNewTarget(e.target.value)}
                      />
                    </div>
                    <DialogFooter className="pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsDialogOpen(false)}
                      >
                        {c.cancelButton}
                      </Button>
                      <Button type="submit">{c.saveButton}</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleResetAllToday}
                className="gap-1.5 h-9 text-muted-foreground hover:text-destructive"
                title={c.resetTodayAll}
              >
                <RotateCcw className="h-4 w-4" />
                <span className="text-xs hidden md:inline">{c.resetTodayAll}</span>
              </Button>
              </>
              )}
            </div>
          </div>

          {/* Daily Streaks & Stats KPI Strip (hidden in distraction-free fullscreen) */}
          {!isExpanded && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-6 mt-6 border-t border-border">
            {/* Streak KPI */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-background/80 border border-border shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <Flame className="h-6 w-6 fill-amber-500 text-amber-500" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground font-medium truncate">
                  {c.streakLabel}
                </p>
                <p className="text-xl font-bold tracking-tight text-foreground">
                  {streakStats.currentStreak}{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    ({streakStats.longestStreak} max)
                  </span>
                </p>
              </div>
            </div>

            {/* Repetitions Today */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-background/80 border border-border shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-lg">
                ∑
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground font-medium truncate">
                  {c.totalRepetitions}
                </p>
                <p className="text-xl font-bold tracking-tight text-foreground font-mono">
                  {stats.totalReps.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Completed Goals */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-background/80 border border-border shadow-xs">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground font-medium truncate">
                  {c.completedGoals}
                </p>
                <p className="text-xl font-bold tracking-tight text-foreground">
                  {stats.completedGoals} / {stats.totalGoals}
                </p>
              </div>
            </div>

            {/* Overall Progress */}
            <div className="flex flex-col justify-center p-3 rounded-xl bg-background/80 border border-border shadow-xs space-y-1.5">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-muted-foreground truncate">
                  {c.overallCompletion}
                </span>
                <span className="text-primary font-bold">{stats.completionPct}%</span>
              </div>
              <Progress value={stats.completionPct} className="h-2" />
            </div>
          </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Category Selector Navigation (hidden in distraction-free fullscreen) */}
      {!isExpanded && (
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {(
          [
            "all",
            "post_prayer",
            "morning",
            "evening",
            "daily_praises",
            "custom",
          ] as DhikrCategory[]
        ).map((categoryKey) => {
          const Icon = CATEGORY_ICONS[categoryKey];
          const isSelected = selectedCategory === categoryKey;
          const countInCategory =
            categoryKey === "all"
              ? itemsWithCounts.length
              : itemsWithCounts.filter((item) => item.category === categoryKey).length;

          return (
            <Button
              key={categoryKey}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setSelectedCategory(categoryKey);
                if (categoryKey !== "all") {
                  const categoryItems = itemsWithCounts.filter(
                    (item) => item.category === categoryKey
                  );
                  if (
                    categoryItems.length > 0 &&
                    !categoryItems.some((item) => item.id === activeItemId)
                  ) {
                    setActiveItemId(categoryItems[0].id);
                  }
                }
              }}
              className={cn(
                "rounded-full gap-2 px-4 h-9 whitespace-nowrap transition-all",
                isSelected
                  ? "shadow-sm font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{c.categories[categoryKey]}</span>
              <Badge
                variant={isSelected ? "secondary" : "outline"}
                className="text-[10px] px-1.5 py-0 h-4 min-w-[16px] flex items-center justify-center"
              >
                {countInCategory}
              </Badge>
            </Button>
          );
        })}
      </div>
      )}

      {/* 3. Main Stage: Category Adhkar List (directly below category selector) & Interactive Tactile Counter */}
      <div
        className={cn(
          "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
          isExpanded && "max-w-5xl w-full mx-auto flex-1 items-center"
        )}
      >
        {/* Category Adhkar List — directly underneath the category bar (5 Cols on desktop, top on mobile; hidden in fullscreen) */}
        {!isExpanded && (
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                <span>{c.categories[selectedCategory]}</span>
                <span className="text-xs font-normal text-muted-foreground">
                  ({filteredItems.length})
                </span>
              </h3>
            </div>

            {selectedCategory === "post_prayer" && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs space-y-1">
                <p className="font-semibold text-amber-800 dark:text-amber-300">
                  {c.fajrMaghribNoticeTitle}
                </p>
                <p className="text-foreground/85 leading-relaxed">
                  {c.fajrMaghribNoticeText}
                </p>
              </div>
            )}

            <div className="space-y-2.5 max-h-[360px] lg:max-h-[640px] overflow-y-auto pr-1">
              {filteredItems.map((item) => {
                const itemTitle = langKey === "de" ? item.titleDe : item.titleEn;
                const itemPrayerNote = langKey === "de" ? item.prayerNoteDe : item.prayerNoteEn;
                const isSelected = item.id === activeItemId;
                const isDone = item.count >= item.target;
                const itemPct = Math.min(
                  100,
                  Math.round((item.count / (item.target || 1)) * 100)
                );

                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveItemId(item.id)}
                    className={cn(
                      "p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3",
                      isSelected
                        ? "bg-primary/10 border-primary shadow-xs ring-1 ring-primary/30"
                        : item.isFajrMaghribException
                        ? "bg-amber-500/5 border-amber-500/30 hover:border-amber-500/60"
                        : "bg-card border-border hover:border-primary/40 hover:bg-muted/40",
                      isDone && !isSelected && "border-emerald-500/40 bg-emerald-500/5"
                    )}
                  >
                    {/* Left: Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-sm truncate text-foreground">
                          {itemTitle}
                        </span>
                        {isDone && (
                          <Check className="h-4 w-4 text-emerald-500 shrink-0 stroke-[3]" />
                        )}
                      </div>
                      {itemPrayerNote && (
                        <p
                          className={cn(
                            "text-[11px] font-medium mt-0.5 truncate",
                            item.isFajrMaghribException
                              ? "text-amber-700 dark:text-amber-400"
                              : "text-primary/80"
                          )}
                        >
                          {itemPrayerNote}
                        </p>
                      )}
                      {item.transliteration && (
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {item.transliteration}
                        </p>
                      )}
                      {/* Mini Progress */}
                      <div className="flex items-center gap-2 mt-2">
                        <Progress value={itemPct} className="h-1.5 flex-1" />
                        <span className="text-[11px] font-mono text-muted-foreground shrink-0">
                          {item.count}/{item.target}
                        </span>
                      </div>
                    </div>

                    {/* Right: Quick Action & Options */}
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        size="sm"
                        variant={isSelected ? "default" : "secondary"}
                        className="h-8 px-2.5 text-xs font-semibold"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveItemId(item.id);
                          if (item.id === activeItemId) {
                            handleIncrement(1);
                          }
                        }}
                      >
                        {item.id === activeItemId ? "+1" : c.countStepPlus1}
                      </Button>

                      {item.isCustom && (
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={(e) => handleDeleteCustom(item.id, e)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          title={c.deleteItem}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Interactive Tactile Counter Stage (7 Cols on desktop, full width in fullscreen) */}
        <Card
          className={cn(
            "border-border shadow-md overflow-hidden relative",
            isExpanded ? "lg:col-span-12 max-w-2xl w-full mx-auto" : "lg:col-span-7"
          )}
        >
          {/* Subtle Top Glow when goal reached */}
          {isGoalReached && (
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-emerald-500 via-primary to-emerald-500 animate-pulse" />
          )}

          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-between gap-2">
              <Badge variant="outline" className="text-xs uppercase tracking-wider">
                {c.categories[activeItem.category]}
              </Badge>
              <div className="flex items-center gap-2">
                {isGoalReached && (
                  <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1">
                    <Check className="h-3 w-3 stroke-[3]" />
                    {c.targetReached}
                  </Badge>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleToggleFullscreen}
                  className="h-8 w-8 text-muted-foreground hover:text-primary"
                  title={isExpanded ? c.fullscreenExit : c.fullscreenEnter}
                  aria-label={isExpanded ? c.fullscreenExit : c.fullscreenEnter}
                >
                  {isExpanded ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            <CardTitle className="text-2xl sm:text-3xl font-bold mt-2">
              {activeTitle}
            </CardTitle>
            {activePrayerNote && (
              <div className="flex justify-center mt-1.5">
                <Badge
                  variant={activeItem.isFajrMaghribException ? "default" : "secondary"}
                  className={cn(
                    "text-xs font-medium",
                    activeItem.isFajrMaghribException &&
                      "bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20"
                  )}
                >
                  {activePrayerNote}
                </Badge>
              </div>
            )}
            <CardDescription className="text-sm font-medium mt-1">
              {activeItem.transliteration}
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col items-center justify-center pt-2 pb-8 space-y-6">
            {/* Arabic Script Display */}
            {activeItem.arabic && (
              <div className="w-full text-center py-3 px-4 rounded-xl bg-muted/30 border border-border/50">
                <p
                  dir="rtl"
                  className="font-quranic text-2xl sm:text-3xl leading-relaxed text-primary select-none whitespace-pre-line"
                >
                  {activeItem.arabic}
                </p>
              </div>
            )}

            {/* Meaning Translation */}
            <p className="text-center text-sm sm:text-base text-muted-foreground italic max-w-md px-2">
              &quot;{activeMeaning}&quot;
            </p>

            {/* Interactive Tactile Circular SVG Ring Counter */}
            <div className="relative flex items-center justify-center my-4 group select-none">
              <svg
                width={radius * 2}
                height={radius * 2}
                className="transform -rotate-90 transition-transform duration-300"
              >
                {/* Background Ring */}
                <circle
                  stroke="currentColor"
                  strokeWidth={stroke}
                  fill="transparent"
                  r={normalizedRadius}
                  cx={radius}
                  cy={radius}
                  className="text-muted/40"
                />
                {/* Active Progress Ring */}
                <circle
                  stroke="currentColor"
                  strokeWidth={stroke}
                  strokeDasharray={`${circumference} ${circumference}`}
                  style={{ strokeDashoffset }}
                  strokeLinecap="round"
                  fill="transparent"
                  r={normalizedRadius}
                  cx={radius}
                  cy={radius}
                  className={cn(
                    "transition-all duration-300",
                    isGoalReached ? "text-emerald-500" : "text-primary"
                  )}
                />
              </svg>

              {/* Big Tap-to-Count Central Button */}
              <button
                id="dhikr-tracker-counter"
                type="button"
                onClick={() => handleIncrement(1)}
                className={cn(
                  "absolute inset-5 rounded-full flex flex-col items-center justify-center transition-all duration-150 cursor-pointer outline-none focus:ring-4 focus:ring-primary/20 touch-manipulation",
                  "bg-gradient-to-b from-card to-muted/80 shadow-md border border-border/60",
                  "active:scale-95 active:shadow-inner hover:bg-muted"
                )}
                aria-label={`Count ${activeTitle}. Current: ${activeItem.count} of ${activeItem.target}`}
              >
                <span className="text-5xl sm:text-6xl font-mono font-extrabold tracking-tight text-foreground">
                  {activeItem.count}
                </span>
                <span className="text-xs sm:text-sm font-medium text-muted-foreground mt-1">
                  / {activeItem.target}
                </span>
                <span
                  className={cn(
                    "text-[11px] font-bold mt-1 px-2 py-0.5 rounded-full",
                    isGoalReached
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  )}
                >
                  {activePercentage}%
                </span>
              </button>
            </div>

            {/* Quick Increment Controls */}
            <div className="w-full max-w-sm flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleIncrement(1)}
                className="flex-1 h-11 text-sm font-semibold border-primary/30 hover:border-primary hover:bg-primary/5 active:scale-95 transition-all"
              >
                {c.countStepPlus1}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleIncrement(5)}
                className="flex-1 h-11 text-sm font-semibold border-primary/30 hover:border-primary hover:bg-primary/5 active:scale-95 transition-all"
              >
                {c.countStepPlus5}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleIncrement(10)}
                className="flex-1 h-11 text-sm font-semibold border-primary/30 hover:border-primary hover:bg-primary/5 active:scale-95 transition-all"
              >
                {c.countStepPlus10}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleResetCurrent}
                className="h-11 w-11 text-muted-foreground hover:text-destructive active:scale-95 transition-all"
                title={c.resetItem}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            {/* Keyboard Hint */}
            <p className="text-xs text-muted-foreground/80 flex items-center gap-1.5 pt-1">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>{c.spacebarHint}</span>
            </p>

            {/* Virtue / Hadith Source Accordion/Toggle */}
            {activeBenefit && (
              <div className="w-full max-w-md pt-2 border-t border-border/60">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowVirtueDetails((prev) => !prev)}
                  className="w-full flex items-center justify-between text-xs text-muted-foreground hover:text-foreground"
                >
                  <span className="flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5 text-primary" />
                    {c.virtueTitle}
                  </span>
                  <span>{showVirtueDetails ? c.hideVirtue : c.viewVirtue}</span>
                </Button>
                {showVirtueDetails && (
                  <div className="mt-2 p-3.5 rounded-lg bg-primary/5 border border-primary/15 text-xs text-foreground/90 leading-relaxed animate-in fade-in duration-200">
                    {activeBenefit}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
