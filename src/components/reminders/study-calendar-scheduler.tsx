"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Calendar,
  Clock,
  Bell,
  BellRing,
  Plus,
  Trash2,
  Download,
  ExternalLink,
  Volume2,
  CheckCircle2,
  BookOpen,
  Sun,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  PRAYER_SETTINGS_EVENT,
  fetchDailyPrayerTimings,
  getLocalLocationSettings,
} from "@/lib/prayer-notifications";
import {
  STUDY_REMINDER_PRAYERS,
  STUDY_REMINDER_PRAYER_OFFSETS,
  STUDY_REMINDER_PRESETS,
  STUDY_REMINDERS_EVENT,
  buildGoogleCalendarLink,
  buildStudyReminderIcs,
  computePrayerRelativeTime,
  formatPrayerRelationLabel,
  getLocalDateString,
  getNextReminderDate,
  getPresetByCategory,
  isValidCategory,
  loadStudyReminders,
  playGentleReminderChime,
  resolveEffectiveReminderTime,
  saveStudyReminders,
  type PrayerTimingsMap,
  type StudyReminder,
  type StudyReminderCategory,
  type StudyReminderPrayerKey,
  type StudyReminderPrayerRelation,
  type StudyReminderRepeat,
  type StudyReminderScheduleMode,
} from "@/lib/study-reminders";

const WEEKDAY_ITEMS = [
  { day: 1, de: "Mo", en: "Mon" },
  { day: 2, de: "Di", en: "Tue" },
  { day: 3, de: "Mi", en: "Wed" },
  { day: 4, de: "Do", en: "Thu" },
  { day: 5, de: "Fr", en: "Fri" },
  { day: 6, de: "Sa", en: "Sat" },
  { day: 0, de: "So", en: "Sun" },
];

const copy = {
  de: {
    sectionTitle: "Persönlicher Ibadah- & Lernkalender",
    sectionSubtitle:
      "Plane feste Uhrzeiten oder Zeiten relativ zu Gebetszeiten (z. B. 15 Min. vor Asr für Koran, Hadith, Hisnul Muslim oder Dhikr) — mit Live-Alarm, sanftem Ton & Handy-Kalender-Export.",
    formTitle: "Neue Kalender-Erinnerung planen",
    categoryLabel: "Bereich wählen",
    titleLabel: "Titel der Erinnerung",
    titlePlaceholder: "z. B. Sura Al-Kahf lesen oder 20 Min. Koran",
    scheduleModeLabel: "Zeitplanung",
    modeFixed: "Feste Uhrzeit",
    modePrayer: "Nach Gebetszeit",
    prayerSelectLabel: "Gebet",
    relationLabel: "Zeitpunkt",
    relationBefore: "Vor",
    relationAfter: "Nach",
    offsetLabel: "Abstand (Minuten)",
    minUnit: "Min.",
    prayerPreviewPrefix: "Heute",
    prayerChangeCity: "Ort ändern",
    prayerLoading: "Gebetszeiten werden geladen...",
    dateLabel: "Datum",
    timeLabel: "Uhrzeit",
    repeatLabel: "Wiederholung",
    repeatOnce: "Einmalig",
    repeatDaily: "Täglich",
    repeatWeekly: "Wöchentlich",
    weekdaysLabel: "Wochentage",
    noteLabel: "Notiz (optional)",
    notePlaceholder: "z. B. Juz 15, Seite 293 oder Morgendhikr",
    soundLabel: "Sanften Erinnerungston abspielen",
    addBtn: "Erinnerung speichern",
    listTitle: "Deine geplanten Termine",
    emptyTitle: "Noch keine Kalender-Erinnerungen geplant.",
    emptyDesc:
      "Wähle links einen Bereich (Koran, Hadith, Hisnul Muslim …), stelle eine Uhrzeit oder Gebetszeit (z. B. 15 Min. vor Asr) ein und speichere deinen Plan.",
    enableNotificationsBtn: "Browser-Benachrichtigungen aktivieren",
    notificationsEnabled: "Benachrichtigungen aktiv",
    notificationsDenied: "Benachrichtigungen im Browser blockiert",
    testAlertBtn: "Ton & Alarm testen",
    testToastTitle: "Erinnerungs-Test ausgelöst",
    testToastDesc: "So meldet sich deine geplante Ibadah-Erinnerung pünktlich zur Uhrzeit.",
    addedToast: "Kalender-Erinnerung gespeichert.",
    deletedToast: "Erinnerung entfernt.",
    icsDownloadedToast: "Kalenderdatei (.ics) heruntergeladen — einfach antippen zum Import.",
    nextAt: "Nächster Termin",
    completedOnce: "Bereits ausgelöst / vergangen",
    pausedLabel: "Pausiert",
    openPage: "Öffnen",
    googleCal: "Google Kalender",
    downloadIcs: ".ics Kalender",
    calendarSyncHint:
      "Tipp: Exportiere einen Termin mit einem Klick in deinen Handy-Kalender (.ics / Google Kalender), damit er auch bei komplett geschlossenem Browser zuverlässig klingelt.",
    quickFillLabel: "Schnellvorlagen",
    quickBeforeAsrQuran: "15 Min. vor Asr · Koran",
    quickQuranTonight: "Heute 20:00 · Koran",
    quickHisnulMorning: "Täglich 07:30 · Hisnul Muslim",
    quickFridayKahf: "Freitags 10:00 · Sura Al-Kahf",
  },
  en: {
    sectionTitle: "Personal Ibadah & Study Calendar",
    sectionSubtitle:
      "Schedule fixed times or prayer-linked reminders (e.g. 15 min before Asr for Quran, Hadith, Hisnul Muslim, or Dhikr) — with on-time browser alerts, gentle chime, and phone calendar sync.",
    formTitle: "Schedule a New Reminder",
    categoryLabel: "Choose Category",
    titleLabel: "Reminder Title",
    titlePlaceholder: "e.g. Read Surah Al-Kahf or 20 min Quran",
    scheduleModeLabel: "Timing Mode",
    modeFixed: "Fixed Clock Time",
    modePrayer: "By Prayer Time",
    prayerSelectLabel: "Prayer",
    relationLabel: "Timing",
    relationBefore: "Before",
    relationAfter: "After",
    offsetLabel: "Offset (Minutes)",
    minUnit: "min",
    prayerPreviewPrefix: "Today",
    prayerChangeCity: "Change city",
    prayerLoading: "Loading prayer times...",
    dateLabel: "Date",
    timeLabel: "Time",
    repeatLabel: "Repeat",
    repeatOnce: "Once",
    repeatDaily: "Daily",
    repeatWeekly: "Weekly",
    weekdaysLabel: "Days of Week",
    noteLabel: "Note (optional)",
    notePlaceholder: "e.g. Juz 15, Page 293, or Morning Adhkar",
    soundLabel: "Play gentle reminder chime",
    addBtn: "Save Reminder",
    listTitle: "Your Scheduled Reminders",
    emptyTitle: "No calendar reminders scheduled yet.",
    emptyDesc:
      "Pick a category on the left (Quran, Hadith, Hisnul Muslim…), choose a clock time or prayer-relative time (e.g. 15 min before Asr), and save.",
    enableNotificationsBtn: "Enable Browser Alerts",
    notificationsEnabled: "Browser Alerts Enabled",
    notificationsDenied: "Browser Alerts Blocked",
    testAlertBtn: "Test Sound & Alert",
    testToastTitle: "Reminder Test Triggered",
    testToastDesc: "Your scheduled Ibadah reminder will alert you just like this on time.",
    addedToast: "Calendar reminder saved.",
    deletedToast: "Reminder deleted.",
    icsDownloadedToast: "Calendar file (.ics) downloaded — tap it to add to your phone calendar.",
    nextAt: "Next reminder",
    completedOnce: "Completed / in the past",
    pausedLabel: "Paused",
    openPage: "Open",
    googleCal: "Google Calendar",
    downloadIcs: ".ics Calendar",
    calendarSyncHint:
      "Tip: Export any reminder to your phone calendar (.ics / Google Calendar) in one tap so it rings reliably even when your browser is completely closed.",
    quickFillLabel: "Quick Presets",
    quickBeforeAsrQuran: "15m before Asr · Quran",
    quickQuranTonight: "Today 20:00 · Quran",
    quickHisnulMorning: "Daily 07:30 · Hisnul Muslim",
    quickFridayKahf: "Fridays 10:00 · Surah Al-Kahf",
  },
};

export function StudyCalendarScheduler() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const c = copy[langKey];
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [reminders, setReminders] = useState<StudyReminder[]>([]);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | "unsupported">(
    "default"
  );
  const [prayerTimings, setPrayerTimings] = useState<PrayerTimingsMap | null>(null);
  const [locationCity, setLocationCity] = useState<string>("Düsseldorf");

  // Form state
  const [category, setCategory] = useState<StudyReminderCategory>("quran");
  const [title, setTitle] = useState<string>("");
  const [targetPath, setTargetPath] = useState<string>("/quran/mushaf");
  const [scheduleMode, setScheduleMode] = useState<StudyReminderScheduleMode>("fixed");
  const [prayerKey, setPrayerKey] = useState<StudyReminderPrayerKey>("Asr");
  const [prayerRelation, setPrayerRelation] = useState<StudyReminderPrayerRelation>("before");
  const [prayerOffsetMinutes, setPrayerOffsetMinutes] = useState<number>(15);
  const [date, setDate] = useState<string>(() => getLocalDateString());
  const [time, setTime] = useState<string>("20:00");
  const [repeat, setRepeat] = useState<StudyReminderRepeat>("daily");
  const [weekdays, setWeekdays] = useState<number[]>([5]); // Friday default for weekly
  const [note, setNote] = useState<string>("");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const loadLocationAndTimings = useCallback(async () => {
    const loc = getLocalLocationSettings();
    setLocationCity(loc.city || "Düsseldorf");
    const timings = await fetchDailyPrayerTimings(loc);
    if (timings) {
      setPrayerTimings(timings);
    }
  }, []);

  useEffect(() => {
    setReminders(loadStudyReminders());
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifPermission(Notification.permission);
    } else {
      setNotifPermission("unsupported");
    }

    loadLocationAndTimings();

    const onUpdated = () => setReminders(loadStudyReminders());
    const onPrayerSettingsUpdated = () => {
      loadLocationAndTimings();
    };
    window.addEventListener(STUDY_REMINDERS_EVENT, onUpdated);
    window.addEventListener(PRAYER_SETTINGS_EVENT, onPrayerSettingsUpdated);
    return () => {
      window.removeEventListener(STUDY_REMINDERS_EVENT, onUpdated);
      window.removeEventListener(PRAYER_SETTINGS_EVENT, onPrayerSettingsUpdated);
    };
  }, [loadLocationAndTimings]);

  // Pre-fill from URL query params (e.g. from Mushaf / Hadith / Hisnul Muslim / Dhikr)
  useEffect(() => {
    const qpCategory = searchParams.get("category");
    const qpTitle = searchParams.get("title");
    const qpPath = searchParams.get("path");

    if (isValidCategory(qpCategory)) {
      setCategory(qpCategory);
      const preset = getPresetByCategory(qpCategory);
      setTargetPath(qpPath || preset.defaultPath);
      setTitle(
        qpTitle ||
          (langKey === "de" ? preset.defaultTitleDe : preset.defaultTitleEn)
      );
      setTime(preset.defaultTime);
    } else if (qpTitle) {
      setTitle(qpTitle);
      if (qpPath) setTargetPath(qpPath);
    }
  }, [searchParams, langKey]);

  const computedPrayerTimePreview = useMemo(() => {
    if (!prayerTimings?.[prayerKey]) return null;
    return computePrayerRelativeTime(
      prayerTimings[prayerKey],
      prayerRelation,
      prayerOffsetMinutes
    );
  }, [prayerTimings, prayerKey, prayerRelation, prayerOffsetMinutes]);

  const handleSelectCategory = (nextCat: StudyReminderCategory) => {
    const preset = getPresetByCategory(nextCat);
    setCategory(nextCat);
    setTargetPath(preset.defaultPath);
    setTime(preset.defaultTime);
    setTitle(langKey === "de" ? preset.defaultTitleDe : preset.defaultTitleEn);
  };

  const handleQuickFill = (kind: "asr-quran" | "quran" | "hisnul" | "kahf") => {
    const today = getLocalDateString();
    if (kind === "asr-quran") {
      setCategory("quran");
      setTitle(
        langKey === "de"
          ? "Koran lesen (15 Min. vor Asr)"
          : "Read Quran (15 min before Asr)"
      );
      setTargetPath("/quran/mushaf");
      setScheduleMode("prayer");
      setPrayerKey("Asr");
      setPrayerRelation("before");
      setPrayerOffsetMinutes(15);
      setDate(today);
      setRepeat("daily");
    } else if (kind === "quran") {
      setCategory("quran");
      setTitle(langKey === "de" ? "Koran im Mushaf lesen" : "Read Quran in Mushaf");
      setTargetPath("/quran/mushaf");
      setScheduleMode("fixed");
      setDate(today);
      setTime("20:00");
      setRepeat("once");
    } else if (kind === "hisnul") {
      setCategory("hisnul-muslim");
      setTitle(langKey === "de" ? "Hisnul Muslim Morgendhikr" : "Hisnul Muslim Morning Adhkar");
      setTargetPath("/hisnul-muslim");
      setScheduleMode("fixed");
      setDate(today);
      setTime("07:30");
      setRepeat("daily");
    } else {
      setCategory("quran");
      setTitle(langKey === "de" ? "Sura Al-Kahf am Freitag" : "Surah Al-Kahf on Friday");
      setTargetPath("/quran/mushaf?surah=18");
      setScheduleMode("fixed");
      setDate(today);
      setTime("10:00");
      setRepeat("weekly");
      setWeekdays([5]);
    }
  };

  const handleToggleWeekday = (day: number) => {
    setWeekdays((prev) => {
      if (prev.includes(day)) {
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleRequestNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
    } catch {
      // Ignore permission errors
    }
  };

  const handleTestAlert = async () => {
    playGentleReminderChime();
    toast({
      title: c.testToastTitle,
      description: c.testToastDesc,
    });
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        new Notification(`Nejat Pro · ${c.testToastTitle}`, {
          body: c.testToastDesc,
          icon: "/icon-192.png",
        });
      } catch {
        // Ignore
      }
    }
  };

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    const preset = getPresetByCategory(category);
    const cleanTitle =
      title.trim() ||
      (langKey === "de" ? preset.defaultTitleDe : preset.defaultTitleEn);

    // Opportunistically ask notification permission on user gesture if still default
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      try {
        const perm = await Notification.requestPermission();
        setNotifPermission(perm);
      } catch {
        // Ignore
      }
    }

    const fallbackTime =
      scheduleMode === "prayer"
        ? computedPrayerTimePreview || time || "15:00"
        : time || "20:00";

    const newItem: StudyReminder = {
      id: `sr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      title: cleanTitle,
      category,
      targetPath: targetPath || preset.defaultPath,
      date: date || getLocalDateString(),
      time: fallbackTime,
      repeat,
      weekdays: repeat === "weekly" ? (weekdays.length > 0 ? weekdays : [5]) : [],
      note: note.trim(),
      soundEnabled,
      enabled: true,
      createdAtIso: new Date().toISOString(),
      scheduleMode,
      ...(scheduleMode === "prayer"
        ? {
            prayerKey,
            prayerRelation,
            prayerOffsetMinutes,
          }
        : {}),
    };

    const next = [newItem, ...reminders];
    setReminders(next);
    saveStudyReminders(next);
    setNote("");
    const prayerSummary = formatPrayerRelationLabel(newItem, langKey);
    toast({
      title: c.addedToast,
      description: prayerSummary
        ? `${cleanTitle} · ${prayerSummary} (${fallbackTime})`
        : `${cleanTitle} · ${fallbackTime}`,
    });
  };

  const handleToggleEnabled = (id: string, enabled: boolean) => {
    const next = reminders.map((item) =>
      item.id === id ? { ...item, enabled } : item
    );
    setReminders(next);
    saveStudyReminders(next);
  };

  const handleDelete = (id: string) => {
    const next = reminders.filter((item) => item.id !== id);
    setReminders(next);
    saveStudyReminders(next);
    toast({ description: c.deletedToast });
  };

  const handleDownloadIcs = (reminder: StudyReminder) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://nejatpro.com";
    const effective = resolveEffectiveReminderTime(reminder, prayerTimings);
    const icsText = buildStudyReminderIcs(reminder, origin, prayerTimings);
    const blob = new Blob([icsText], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nejat-pro-${reminder.category}-${effective.replace(":", "")}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ description: c.icsDownloadedToast });
  };

  const sortedReminders = useMemo(() => {
    return [...reminders].sort((a, b) => {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      const nextA =
        getNextReminderDate(a, new Date(), prayerTimings)?.getTime() ??
        Number.MAX_SAFE_INTEGER;
      const nextB =
        getNextReminderDate(b, new Date(), prayerTimings)?.getTime() ??
        Number.MAX_SAFE_INTEGER;
      return nextA - nextB;
    });
  }, [reminders, prayerTimings]);

  const formatRepeatSummary = (item: StudyReminder): string => {
    if (item.repeat === "once") {
      return `${c.repeatOnce} · ${item.date}`;
    }
    if (item.repeat === "daily") {
      return c.repeatDaily;
    }
    const dayLabels = item.weekdays
      .map((d) => WEEKDAY_ITEMS.find((w) => w.day === d)?.[langKey])
      .filter(Boolean)
      .join(", ");
    return `${c.repeatWeekly}${dayLabels ? ` (${dayLabels})` : ""}`;
  };

  return (
    <section className="space-y-5">
      {/* Section Header + Notification Status Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2.5">
            <Calendar className="h-6 w-6 text-primary shrink-0" />
            <span>{c.sectionTitle}</span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl">
            {c.sectionSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {notifPermission === "granted" ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 px-3 py-2 rounded-lg border border-emerald-500/35 bg-emerald-500/10">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{c.notificationsEnabled}</span>
            </div>
          ) : notifPermission === "denied" ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive px-3 py-2 rounded-lg border border-destructive/35 bg-destructive/10">
              <Bell className="h-4 w-4 shrink-0" />
              <span>{c.notificationsDenied}</span>
            </div>
          ) : notifPermission === "default" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleRequestNotifications}
              className="min-h-[40px] gap-1.5 border-primary/40"
            >
              <BellRing className="h-4 w-4 text-primary" />
              <span>{c.enableNotificationsBtn}</span>
            </Button>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleTestAlert}
            className="min-h-[40px] gap-1.5"
          >
            <Volume2 className="h-4 w-4 text-primary" />
            <span>{c.testAlertBtn}</span>
          </Button>
        </div>
      </div>

      {/* Responsive 2-Column Workspace: Scheduler Form + Active Calendar List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Create Calendar Reminder Form */}
        <Card className="lg:col-span-5 border-border/80 bg-card shadow-sm">
          <CardHeader className="pb-4 border-b border-border/60">
            <CardTitle className="text-lg font-bold">{c.formTitle}</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              {c.quickFillLabel}
            </CardDescription>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickFill("asr-quran")}
                className="h-8 text-xs border-primary/45 text-foreground"
              >
                {c.quickBeforeAsrQuran}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickFill("quran")}
                className="h-8 text-xs"
              >
                {c.quickQuranTonight}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickFill("hisnul")}
                className="h-8 text-xs"
              >
                {c.quickHisnulMorning}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleQuickFill("kahf")}
                className="h-8 text-xs"
              >
                {c.quickFridayKahf}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="pt-4">
            <form onSubmit={handleCreateReminder} className="space-y-4">
              {/* Category Selector Grid */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">
                  {c.categoryLabel}
                </Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
                  {STUDY_REMINDER_PRESETS.map((preset) => {
                    const active = category === preset.category;
                    return (
                      <button
                        key={preset.category}
                        type="button"
                        onClick={() => handleSelectCategory(preset.category)}
                        className={cn(
                          "min-h-[38px] px-3 py-1.5 rounded-lg border text-xs font-semibold text-left transition-colors truncate",
                          active
                            ? "border-primary bg-primary/12 text-foreground"
                            : "border-border/75 bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        )}
                      >
                        {langKey === "de" ? preset.labelDe : preset.labelEn}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title Input */}
              <div className="space-y-1.5">
                <Label htmlFor="study-reminder-title" className="text-xs font-medium">
                  {c.titleLabel}
                </Label>
                <Input
                  id="study-reminder-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={c.titlePlaceholder}
                  className="h-10"
                />
              </div>

              {/* Schedule Mode Toggle: Fixed Clock Time vs Prayer-Relative */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{c.scheduleModeLabel}</Label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setScheduleMode("fixed")}
                    className={cn(
                      "min-h-[40px] px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors",
                      scheduleMode === "fixed"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.modeFixed}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setScheduleMode("prayer")}
                    className={cn(
                      "min-h-[40px] px-3 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors",
                      scheduleMode === "prayer"
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Sun className="h-3.5 w-3.5 shrink-0" />
                    <span>{c.modePrayer}</span>
                  </button>
                </div>
              </div>

              {scheduleMode === "fixed" ? (
                /* Fixed Date + Time Pickers */
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="study-reminder-date" className="text-xs font-medium">
                      {c.dateLabel}
                    </Label>
                    <Input
                      id="study-reminder-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-10 tabular-nums"
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="study-reminder-time" className="text-xs font-medium">
                      {c.timeLabel}
                    </Label>
                    <Input
                      id="study-reminder-time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="h-10 tabular-nums"
                      required
                    />
                  </div>
                </div>
              ) : (
                /* Prayer-Relative Configuration (e.g. 15 min before Asr) */
                <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium text-foreground">
                      {c.prayerSelectLabel}
                    </Label>
                    <div className="grid grid-cols-5 gap-1">
                      {STUDY_REMINDER_PRAYERS.map((p) => {
                        const active = prayerKey === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPrayerKey(p)}
                            className={cn(
                              "min-h-[38px] rounded-lg border text-xs font-semibold transition-colors px-1",
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border/75 bg-background text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {p}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium text-foreground">
                        {c.relationLabel}
                      </Label>
                      <div className="grid grid-cols-2 gap-1">
                        {(
                          [
                            { id: "before", label: c.relationBefore },
                            { id: "after", label: c.relationAfter },
                          ] as { id: StudyReminderPrayerRelation; label: string }[]
                        ).map((rel) => (
                          <button
                            key={rel.id}
                            type="button"
                            onClick={() => setPrayerRelation(rel.id)}
                            className={cn(
                              "min-h-[36px] rounded-lg border text-xs font-semibold transition-colors",
                              prayerRelation === rel.id
                                ? "border-primary bg-primary/15 text-primary"
                                : "border-border/75 bg-background text-muted-foreground hover:text-foreground"
                            )}
                          >
                            {rel.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="study-reminder-offset" className="text-xs font-medium text-foreground">
                        {c.offsetLabel}
                      </Label>
                      <select
                        id="study-reminder-offset"
                        value={prayerOffsetMinutes}
                        onChange={(e) => setPrayerOffsetMinutes(Number(e.target.value))}
                        className="w-full h-9 rounded-lg border border-input bg-background px-2.5 text-xs font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        {STUDY_REMINDER_PRAYER_OFFSETS.map((mins) => (
                          <option key={mins} value={mins}>
                            {mins} {c.minUnit}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs border-t border-border/50">
                    <span className="text-foreground/90 font-medium tabular-nums">
                      {computedPrayerTimePreview && prayerTimings?.[prayerKey]
                        ? `${c.prayerPreviewPrefix} (${locationCity}): ${computedPrayerTimePreview} · ${prayerKey} ${prayerTimings[prayerKey]}`
                        : c.prayerLoading}
                    </span>
                    <Link
                      href="/prayer-times"
                      className="text-primary underline underline-offset-2 hover:opacity-80 shrink-0"
                    >
                      {c.prayerChangeCity}
                    </Link>
                  </div>

                  {repeat === "once" && (
                    <div className="space-y-1">
                      <Label htmlFor="study-reminder-prayer-date" className="text-xs font-medium">
                        {c.dateLabel}
                      </Label>
                      <Input
                        id="study-reminder-prayer-date"
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="h-9 tabular-nums bg-background"
                        required
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Repeat Mode */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">{c.repeatLabel}</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "once", label: c.repeatOnce },
                      { id: "daily", label: c.repeatDaily },
                      { id: "weekly", label: c.repeatWeekly },
                    ] as { id: StudyReminderRepeat; label: string }[]
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setRepeat(mode.id)}
                      className={cn(
                        "min-h-[40px] rounded-lg border text-xs font-semibold transition-colors",
                        repeat === mode.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border/80 bg-background text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Weekday Selector (when Weekly is selected) */}
              {repeat === "weekly" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium text-muted-foreground">
                    {c.weekdaysLabel}
                  </Label>
                  <div className="grid grid-cols-7 gap-1">
                    {WEEKDAY_ITEMS.map((w) => {
                      const active = weekdays.includes(w.day);
                      return (
                        <button
                          key={w.day}
                          type="button"
                          onClick={() => handleToggleWeekday(w.day)}
                          className={cn(
                            "min-h-[38px] rounded-lg border text-xs font-semibold transition-colors",
                            active
                              ? "border-primary bg-primary/15 text-primary"
                              : "border-border/75 bg-background text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {langKey === "de" ? w.de : w.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Optional Note */}
              <div className="space-y-1.5">
                <Label htmlFor="study-reminder-note" className="text-xs font-medium">
                  {c.noteLabel}
                </Label>
                <Input
                  id="study-reminder-note"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={c.notePlaceholder}
                  className="h-10"
                />
              </div>

              {/* Sound Toggle */}
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border/75 bg-background/60 px-3.5 py-2.5">
                <Label
                  htmlFor="study-reminder-sound"
                  className="text-xs sm:text-sm font-medium cursor-pointer"
                >
                  {c.soundLabel}
                </Label>
                <Switch
                  id="study-reminder-sound"
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full min-h-[46px] font-semibold gap-2"
              >
                <Plus className="h-4 w-4" />
                <span>{c.addBtn}</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Right Column: Scheduled Calendar List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <span>
                {c.listTitle} ({reminders.length})
              </span>
            </h3>
          </div>

          {sortedReminders.length === 0 ? (
            <Card className="border-dashed border-border/80 bg-card/60">
              <CardContent className="p-8 text-center space-y-2">
                <BookOpen className="h-8 w-8 text-primary/45 mx-auto" />
                <p className="text-base font-semibold text-foreground">{c.emptyTitle}</p>
                <p className="text-xs sm:text-sm text-muted-foreground max-w-md mx-auto">
                  {c.emptyDesc}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {sortedReminders.map((item) => {
                const preset = getPresetByCategory(item.category);
                const effectiveTime = resolveEffectiveReminderTime(item, prayerTimings);
                const prayerLabel = formatPrayerRelationLabel(item, langKey);
                const nextDate = getNextReminderDate(item, new Date(), prayerTimings);
                const origin =
                  typeof window !== "undefined"
                    ? window.location.origin
                    : "https://nejatpro.com";
                const googleCalUrl = buildGoogleCalendarLink(item, origin, prayerTimings);

                return (
                  <Card
                    key={item.id}
                    className={cn(
                      "border transition-colors",
                      item.enabled
                        ? "border-border/80 bg-card"
                        : "border-border/50 bg-muted/30 opacity-75"
                    )}
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                            <span>{langKey === "de" ? preset.labelDe : preset.labelEn}</span>
                            <span className="text-muted-foreground">·</span>
                            <span className="font-mono tabular-nums text-foreground">
                              {effectiveTime}
                            </span>
                            {prayerLabel && (
                              <>
                                <span className="text-muted-foreground">·</span>
                                <span className="normal-case tracking-normal text-primary">
                                  {prayerLabel}
                                </span>
                              </>
                            )}
                            <span className="text-muted-foreground">·</span>
                            <span className="text-muted-foreground normal-case tracking-normal font-normal">
                              {formatRepeatSummary(item)}
                            </span>
                          </div>
                          <p className="text-base font-bold text-foreground break-words">
                            {item.title}
                          </p>
                          {item.note && (
                            <p className="text-xs sm:text-sm text-muted-foreground">
                              {item.note}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {!item.enabled
                              ? c.pausedLabel
                              : nextDate
                              ? `${c.nextAt}: ${nextDate.toLocaleDateString(
                                  langKey === "de" ? "de-DE" : "en-US",
                                  { weekday: "short", day: "numeric", month: "short" }
                                )}, ${effectiveTime}`
                              : c.completedOnce}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Switch
                            checked={item.enabled}
                            onCheckedChange={(checked) =>
                              handleToggleEnabled(item.id, checked)
                            }
                            aria-label={item.title}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(item.id)}
                            aria-label={c.deletedToast}
                            className="h-9 w-9 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
                        <Button
                          asChild
                          variant="secondary"
                          size="sm"
                          className="h-9 text-xs gap-1.5 font-semibold"
                        >
                          <Link href={item.targetPath || preset.defaultPath}>
                            <span>{c.openPage}</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownloadIcs(item)}
                          className="h-9 text-xs gap-1.5"
                        >
                          <Download className="h-3.5 w-3.5 text-primary" />
                          <span>{c.downloadIcs}</span>
                        </Button>

                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-9 text-xs gap-1.5"
                        >
                          <a
                            href={googleCalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Calendar className="h-3.5 w-3.5 text-primary" />
                            <span>{c.googleCal}</span>
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <p className="text-xs text-muted-foreground leading-relaxed rounded-xl border border-border/70 bg-muted/30 p-3.5">
            {c.calendarSyncHint}
          </p>
        </div>
      </div>
    </section>
  );
}
