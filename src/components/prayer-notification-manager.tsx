"use client";

import { useEffect, useRef } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { useLanguage } from "@/components/language-provider";
import { useToast } from "@/hooks/use-toast";
import {
  fetchDailyPrayerTimings,
  getDuePrayerAlert,
  getLocalDateKey,
  getLocalLocationSettings,
  getLocalPrayerSettings,
  markFiredPrayerAlert,
  PRAYER_SETTINGS_EVENT,
  registerPrayerServiceWorker,
  showPrayerNotification,
  subscribeToPrayerLocation,
  subscribeToPrayerSettings,
  type PrayerLocationSettings,
  type PrayerNotificationSettings,
} from "@/lib/prayer-notifications";

export function PrayerNotificationManager() {
  const [user] = useAuthState(auth);
  const { language } = useLanguage();
  const { toast } = useToast();

  const settingsRef = useRef<PrayerNotificationSettings>(getLocalPrayerSettings());
  const locationRef = useRef<PrayerLocationSettings>(getLocalLocationSettings());

  useEffect(() => {
    registerPrayerServiceWorker();
  }, []);

  useEffect(() => {
    const unsubSettings = subscribeToPrayerSettings(user?.uid, (next) => {
      settingsRef.current = next;
    });
    const unsubLocation = subscribeToPrayerLocation(user?.uid, (next) => {
      locationRef.current = next;
    });

    const handleLocalSync = () => {
      settingsRef.current = getLocalPrayerSettings();
      locationRef.current = getLocalLocationSettings();
    };
    window.addEventListener(PRAYER_SETTINGS_EVENT, handleLocalSync);

    return () => {
      unsubSettings();
      unsubLocation();
      window.removeEventListener(PRAYER_SETTINGS_EVENT, handleLocalSync);
    };
  }, [user?.uid]);

  useEffect(() => {
    let cancelled = false;

    const checkAndNotify = async () => {
      const settings = settingsRef.current;
      if (!settings.notificationsEnabled) return;

      const timings = await fetchDailyPrayerTimings(locationRef.current);
      if (cancelled || !timings) return;

      const now = new Date();
      const due = getDuePrayerAlert(timings, settings, now);
      if (!due) return;

      const dateKey = getLocalDateKey(now);
      const offset = Math.max(0, Math.min(60, settings.notifyMinutesBefore || 0));
      markFiredPrayerAlert(dateKey, due.prayer, offset);

      const isPreAlert = offset > 0;
      const city = locationRef.current.city;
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
          ? `${due.prayer} um ${due.time}${city ? ` • ${city}` : ""}. Nimm dir einen Moment für das Gebet.`
          : `${due.prayer} at ${due.time}${city ? ` • ${city}` : ""}. Take a moment to prepare for Salah.`;

      await showPrayerNotification({
        title,
        body,
        tag: `nejat-prayer-${dateKey}-${due.prayer}`,
        url: "/prayer-times",
        playSound: settings.soundEnabled,
      });

      toast({
        title,
        description: body,
      });
    };

    checkAndNotify();
    const interval = setInterval(checkAndNotify, 20000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [language, toast]);

  return null;
}
