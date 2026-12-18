"use client";

import { useEffect, useRef, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Volume2, Square, Play, Loader2 } from "lucide-react";
import {
  enableWebPushIfConfigured,
  fetchDailyPrayerTimings,
  getAzanPlaybackState,
  getDuePrayerAlert,
  getLocalDateKey,
  getLocalLocationSettings,
  getLocalPrayerSettings,
  getMuezzinById,
  getNextPrayerTriggerMs,
  hasAnyActivePushTopics,
  markFiredPrayerAlert,
  persistPushDeviceToFirestore,
  playAzanAudio,
  PRAYER_SETTINGS_EVENT,
  registerPrayerServiceWorker,
  registerPushDeviceForUser,
  showPrayerNotification,
  stopAzanAudio,
  subscribeAzanPlayback,
  subscribeToPrayerLocation,
  subscribeToPrayerSettings,
  syncPendingSubscriptionFromSW,
  syncRealtimePushScheduleToServer,
  unlockAzanAudio,
  type AzanPlaybackState,
  type PrayerKey,
  type PrayerLocationSettings,
  type PrayerNotificationSettings,
} from "@/lib/prayer-notifications";

export function PrayerNotificationManager() {
  const [user] = useAuthState(auth);
  const { language } = useLanguage();
  const { toast } = useToast();

  const settingsRef = useRef<PrayerNotificationSettings>(getLocalPrayerSettings());
  const locationRef = useRef<PrayerLocationSettings>(getLocalLocationSettings());
  const [playback, setPlayback] = useState<AzanPlaybackState>(getAzanPlaybackState);
  const [scheduleVersion, setScheduleVersion] = useState(0);
  const syncedPushForUidRef = useRef<string | null>(null);

  useEffect(() => {
    registerPrayerServiceWorker();
    const unsubPlayback = subscribeAzanPlayback(setPlayback);
    return () => {
      unsubPlayback();
    };
  }, []);

  // Unlock browser audio on first user interaction so scheduled Azan alerts play smoothly
  useEffect(() => {
    const handleFirstGesture = () => {
      if (settingsRef.current.notificationsEnabled && settingsRef.current.soundEnabled) {
        unlockAzanAudio();
      }
    };
    window.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    window.addEventListener("keydown", handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture);
      window.removeEventListener("keydown", handleFirstGesture);
    };
  }, []);

  // Handle Service Worker push messages (background push -> immediate Azan playback + rotated subscription sync)
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

    const handleSwMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data) return;

      if (data.type === "PUSH_SUBSCRIPTION_CHANGED" && data.subscription) {
        const langKey = language === "en" ? "en" : "de";
        if (user?.uid) {
          void persistPushDeviceToFirestore(user.uid, data.subscription, langKey);
        }
        void syncRealtimePushScheduleToServer({
          subscription: data.subscription,
          azan: settingsRef.current,
          location: locationRef.current,
          language: langKey,
        });
        return;
      }

      if (data.type !== "PLAY_AZAN_PUSH") return;
      if (data.soundEnabled === false) return;

      const muezzinId = data.muezzin || settingsRef.current.muezzin;
      const prayer = (data.prayer || undefined) as PrayerKey | "Test" | undefined;
      void playAzanAudio(muezzinId, { prayer });

      if (data.title) {
        toast({
          title: data.title,
          description: data.body || undefined,
        });
      }
    };

    navigator.serviceWorker.addEventListener("message", handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener("message", handleSwMessage);
    };
  }, [toast, user?.uid, language]);

  // Handle opening app from a Push Notification click (?playAzan=1&muezzin=...&prayer=...)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("playAzan") === "1") {
      const muezzinId = params.get("muezzin") || settingsRef.current.muezzin;
      const prayerParam = params.get("prayer") as PrayerKey | "Test" | null;
      void playAzanAudio(muezzinId, { prayer: prayerParam || undefined });

      params.delete("playAzan");
      params.delete("muezzin");
      params.delete("prayer");
      const cleanSearch = params.toString();
      const nextUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ""}${window.location.hash}`;
      window.history.replaceState({}, "", nextUrl);
    }
  }, []);

  useEffect(() => {
    const langKey = language === "en" ? "en" : "de";
    const syncKey = `${user?.uid || "guest"}:${langKey}`;

    void syncPendingSubscriptionFromSW(user?.uid, langKey);
    if (
      user?.uid &&
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "granted"
    ) {
      void hasAnyActivePushTopics(user.uid).then((hasTopics) => {
        if (hasTopics) {
          void registerPushDeviceForUser(user.uid, langKey);
        }
      });
    }

    const unsubSettings = subscribeToPrayerSettings(user?.uid, (next) => {
      settingsRef.current = next;
      setScheduleVersion((v) => v + 1);
      if (
        next.notificationsEnabled &&
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        syncedPushForUidRef.current !== syncKey
      ) {
        syncedPushForUidRef.current = syncKey;
        void enableWebPushIfConfigured(user?.uid, langKey);
      }
    });
    const unsubLocation = subscribeToPrayerLocation(user?.uid, (next) => {
      locationRef.current = next;
      setScheduleVersion((v) => v + 1);
    });

    const handleLocalSync = () => {
      settingsRef.current = getLocalPrayerSettings();
      locationRef.current = getLocalLocationSettings();
      setScheduleVersion((v) => v + 1);
    };
    window.addEventListener(PRAYER_SETTINGS_EVENT, handleLocalSync);

    return () => {
      unsubSettings();
      unsubLocation();
      window.removeEventListener(PRAYER_SETTINGS_EVENT, handleLocalSync);
    };
  }, [user?.uid, language]);

  useEffect(() => {
    let cancelled = false;
    let exactTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleExactNext = (timings: Awaited<ReturnType<typeof fetchDailyPrayerTimings>>) => {
      if (exactTimer) {
        clearTimeout(exactTimer);
        exactTimer = null;
      }
      if (!timings || cancelled) return;
      const delay = getNextPrayerTriggerMs(timings, settingsRef.current, new Date());
      if (delay !== null && delay > 0 && delay <= 24 * 60 * 60 * 1000) {
        exactTimer = setTimeout(() => {
          void checkAndNotify();
        }, Math.min(delay + 1000, 2147483000));
      }
    };

    const checkAndNotify = async () => {
      const settings = settingsRef.current;
      if (!settings.notificationsEnabled) return;

      const timings = await fetchDailyPrayerTimings(locationRef.current);
      if (cancelled || !timings) return;

      scheduleExactNext(timings);

      const now = new Date();
      const due = getDuePrayerAlert(timings, settings, now);
      if (!due) return;

      const dateKey = getLocalDateKey(now);
      const offset = Math.max(0, Math.min(60, settings.notifyMinutesBefore || 0));
      markFiredPrayerAlert(dateKey, due.prayer, offset);

      const isPreAlert = offset > 0;
      const city = locationRef.current.city;
      const muezzin = getMuezzinById(settings.muezzin);
      const title =
        language === "de"
          ? isPreAlert
            ? `In ${offset} Min: ${due.prayer}-Gebet`
            : `Gebetszeit: ${due.prayer} (${due.time})`
          : isPreAlert
          ? `In ${offset} min: ${due.prayer} Prayer`
          : `Prayer Time: ${due.prayer} (${due.time})`;

      const body =
        language === "de"
          ? `${due.prayer} um ${due.time}${city ? ` • ${city}` : ""} • Azan: ${muezzin.name}`
          : `${due.prayer} at ${due.time}${city ? ` • ${city}` : ""} • Adhan: ${muezzin.name}`;

      await showPrayerNotification({
        title,
        body,
        tag: `nejat-prayer-${dateKey}-${due.prayer}`,
        playSound: settings.soundEnabled,
        muezzin: muezzin.id,
        prayer: due.prayer,
      });

      toast({
        title,
        description: body,
      });
    };

    void checkAndNotify();
    const interval = setInterval(() => {
      void checkAndNotify();
    }, 15000);

    const handleWakeCheck = () => {
      if (document.visibilityState === "visible") {
        void checkAndNotify();
      }
    };
    document.addEventListener("visibilitychange", handleWakeCheck);
    window.addEventListener("focus", handleWakeCheck);
    window.addEventListener("online", handleWakeCheck);

    return () => {
      cancelled = true;
      clearInterval(interval);
      if (exactTimer) clearTimeout(exactTimer);
      document.removeEventListener("visibilitychange", handleWakeCheck);
      window.removeEventListener("focus", handleWakeCheck);
      window.removeEventListener("online", handleWakeCheck);
    };
  }, [language, toast, scheduleVersion]);

  const showFloatingBar =
    playback.isPlaying || playback.isLoading || playback.autoplayBlocked;

  if (!showFloatingBar) return null;

  const activeMuezzin = getMuezzinById(playback.muezzinId);
  const isDe = language !== "en";
  const prayerHeading =
    playback.prayer === "Preview"
      ? isDe
        ? "Azan-Vorschau"
        : "Adhan Preview"
      : playback.prayer === "Test"
      ? isDe
        ? "Azan-Push-Test"
        : "Adhan Push Test"
      : playback.prayer
      ? isDe
        ? `${playback.prayer}-Gebet • Azan`
        : `${playback.prayer} Prayer • Adhan`
      : isDe
      ? "Gebetsruf (Azan)"
      : "Call to Prayer (Adhan)";

  return (
    <div
      role="region"
      aria-label={isDe ? "Azan-Wiedergabe" : "Adhan Playback"}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md rounded-xl border border-primary/40 bg-card/95 backdrop-blur-md shadow-xl p-3.5 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="h-10 w-10 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
          {playback.isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Volume2 className="h-5 w-5 animate-pulse" />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {prayerHeading}
          </p>
          <p className="text-xs text-muted-foreground truncate">
            {playback.autoplayBlocked
              ? isDe
                ? `Tippe zum Starten • ${activeMuezzin.name}`
                : `Tap to play • ${activeMuezzin.name}`
              : activeMuezzin.name}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {playback.autoplayBlocked ? (
          <Button
            type="button"
            size="sm"
            onClick={() =>
              void playAzanAudio(activeMuezzin.id, {
                prayer: playback.prayer || undefined,
              })
            }
          >
            <Play className="mr-1.5 h-3.5 w-3.5" />
            {isDe ? "Abspielen" : "Play"}
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            onClick={stopAzanAudio}
          >
            <Square className="mr-1.5 h-3.5 w-3.5 fill-current" />
            {isDe ? "Stoppen" : "Stop"}
          </Button>
        )}
      </div>
    </div>
  );
}
