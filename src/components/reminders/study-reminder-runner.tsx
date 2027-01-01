"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { BellRing, ExternalLink, X } from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import {
  PRAYER_SETTINGS_EVENT,
  fetchDailyPrayerTimings,
  getLocalDateKey,
  getLocalLocationSettings,
} from "@/lib/prayer-notifications";
import {
  STUDY_REMINDERS_EVENT,
  formatPrayerRelationLabel,
  getReminderFireKey,
  isStudyReminderDue,
  loadStudyReminders,
  playGentleReminderChime,
  resolveEffectiveReminderTime,
  saveStudyReminders,
  type PrayerTimingsMap,
  type StudyReminder,
} from "@/lib/study-reminders";

interface ActiveAlert {
  id: string;
  title: string;
  note: string;
  targetPath: string;
  time: string;
  prayerLabel: string | null;
}

export function StudyReminderRunner() {
  const { language } = useLanguage();
  const langKey = language === "en" ? "en" : "de";
  const [activeAlert, setActiveAlert] = useState<ActiveAlert | null>(null);
  const prayerTimingsRef = useRef<PrayerTimingsMap | null>(null);
  const prayerDateKeyRef = useRef<string>("");

  const refreshPrayerTimingsIfNeeded = useCallback(async (force = false) => {
    const todayKey = getLocalDateKey();
    if (!force && prayerDateKeyRef.current === todayKey && prayerTimingsRef.current) {
      return;
    }
    const timings = await fetchDailyPrayerTimings(getLocalLocationSettings());
    if (timings) {
      prayerTimingsRef.current = timings;
      prayerDateKeyRef.current = todayKey;
    }
  }, []);

  const checkDueReminders = useCallback(() => {
    const reminders = loadStudyReminders();
    if (reminders.length === 0) return;

    const hasPrayerMode = reminders.some((r) => r.enabled && r.scheduleMode === "prayer");
    if (hasPrayerMode && prayerDateKeyRef.current !== getLocalDateKey()) {
      void refreshPrayerTimingsIfNeeded(false);
    }

    const now = new Date();
    const timings = prayerTimingsRef.current;
    let changed = false;
    let firstFired: StudyReminder | null = null;

    const updated = reminders.map((item) => {
      if (!isStudyReminderDue(item, now, timings)) return item;

      changed = true;
      if (!firstFired) firstFired = item;

      const fireKey = getReminderFireKey(item, now);
      return {
        ...item,
        lastTriggeredKey: fireKey,
        // Automatically mark one-time reminders as completed after firing
        enabled: item.repeat === "once" ? false : item.enabled,
      };
    });

    if (!changed || !firstFired) return;

    saveStudyReminders(updated);

    const fired = firstFired as StudyReminder;
    const effectiveTime = resolveEffectiveReminderTime(fired, timings);
    const prayerLabel = formatPrayerRelationLabel(fired, langKey);

    if (fired.soundEnabled) {
      playGentleReminderChime();
    }

    setActiveAlert({
      id: fired.id,
      title: fired.title,
      note: fired.note,
      targetPath: fired.targetPath || "/reminders",
      time: effectiveTime,
      prayerLabel,
    });

    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      try {
        const bodyParts = [
          prayerLabel,
          fired.note ||
            (langKey === "de"
              ? "Zeit für deine geplante islamische Lese- & Lernzeit."
              : "Time for your scheduled Islamic reading & study session."),
        ].filter(Boolean);
        const notif = new Notification(`Nejat Pro · ${fired.title}`, {
          body: bodyParts.join(" — "),
          icon: "/icon-192.png",
          tag: `nejat-study-${fired.id}`,
        });
        notif.onclick = () => {
          window.focus();
          if (fired.targetPath) {
            window.location.href = fired.targetPath;
          }
          notif.close();
        };
      } catch {
        // Ignore Notification constructor errors on restricted platforms
      }
    }
  }, [langKey, refreshPrayerTimingsIfNeeded]);

  useEffect(() => {
    void refreshPrayerTimingsIfNeeded(true).then(() => checkDueReminders());
    const interval = window.setInterval(checkDueReminders, 15_000);
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshPrayerTimingsIfNeeded(false).then(() => checkDueReminders());
      }
    };
    const onUpdated = () => checkDueReminders();
    const onPrayerSettingsUpdated = () => {
      void refreshPrayerTimingsIfNeeded(true).then(() => checkDueReminders());
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    window.addEventListener(STUDY_REMINDERS_EVENT, onUpdated);
    window.addEventListener(PRAYER_SETTINGS_EVENT, onPrayerSettingsUpdated);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
      window.removeEventListener(STUDY_REMINDERS_EVENT, onUpdated);
      window.removeEventListener(PRAYER_SETTINGS_EVENT, onPrayerSettingsUpdated);
    };
  }, [checkDueReminders, refreshPrayerTimingsIfNeeded]);

  if (!activeAlert) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-[390px] z-50 rounded-2xl border border-primary/50 bg-card text-card-foreground shadow-xl p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0 mt-0.5">
            <BellRing className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-primary tabular-nums">
              {langKey === "de" ? "Kalender-Erinnerung" : "Calendar Reminder"} · {activeAlert.time}
              {activeAlert.prayerLabel ? ` · ${activeAlert.prayerLabel}` : ""}
            </p>
            <p className="text-sm sm:text-base font-bold text-foreground truncate">
              {activeAlert.title}
            </p>
            {activeAlert.note && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                {activeAlert.note}
              </p>
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setActiveAlert(null)}
          aria-label={langKey === "de" ? "Schließen" : "Dismiss"}
          className="h-8 w-8 shrink-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setActiveAlert(null)}
          className="h-9 text-xs"
        >
          {langKey === "de" ? "Später" : "Dismiss"}
        </Button>
        <Button
          asChild
          size="sm"
          onClick={() => setActiveAlert(null)}
          className="h-9 text-xs gap-1.5 font-semibold"
        >
          <Link href={activeAlert.targetPath}>
            <span>{langKey === "de" ? "Jetzt öffnen" : "Open Now"}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
