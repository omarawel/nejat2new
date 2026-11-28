"use client";

import { auth, db, functions, handleFirestoreError, OperationType } from "@/lib/firebase";
import { doc, getDoc, onSnapshot, setDoc, Timestamp } from "firebase/firestore";
import { httpsCallable } from "firebase/functions";

export type PrayerKey = "Fajr" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export const PRAYER_KEYS: PrayerKey[] = [
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
];

export const PRAYER_LABELS: Record<"de" | "en", Record<PrayerKey, string>> = {
  de: {
    Fajr: "Fajr",
    Dhuhr: "Dhuhr",
    Asr: "Asr",
    Maghrib: "Maghrib",
    Isha: "Isha",
  },
  en: {
    Fajr: "Fajr",
    Dhuhr: "Dhuhr",
    Asr: "Asr",
    Maghrib: "Maghrib",
    Isha: "Isha",
  },
};

export interface PrayerNotificationSettings {
  notificationsEnabled: boolean;
  enabledPrayers: Record<PrayerKey, boolean>;
  muezzin: string;
  soundEnabled: boolean;
  notifyMinutesBefore: number;
}

export interface PrayerLocationSettings {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
  timezone: string;
  method: number;
}

export const DEFAULT_PRAYER_SETTINGS: PrayerNotificationSettings = {
  notificationsEnabled: false,
  enabledPrayers: {
    Fajr: true,
    Dhuhr: true,
    Asr: true,
    Maghrib: true,
    Isha: true,
  },
  muezzin: "alafasy",
  soundEnabled: true,
  notifyMinutesBefore: 0,
};

export const DEFAULT_LOCATION_SETTINGS: PrayerLocationSettings = {
  latitude: 51.2277,
  longitude: 6.7735,
  city: "Düsseldorf",
  country: "Germany",
  timezone: "Europe/Berlin",
  method: 4,
};

const SETTINGS_STORAGE_KEY = "nejat_prayer_notif_settings";
const LOCATION_STORAGE_KEY = "nejat_prayer_location_settings";
const TIMINGS_CACHE_KEY = "nejat_prayer_timings_cache";
const FIRED_NOTIFS_KEY = "nejat_prayer_fired_alerts";
export const PRAYER_SETTINGS_EVENT = "nejat-prayer-settings-updated";

function emitSettingsUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PRAYER_SETTINGS_EVENT));
  }
}

export function getLocalPrayerSettings(): PrayerNotificationSettings {
  if (typeof window === "undefined") return DEFAULT_PRAYER_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_PRAYER_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PRAYER_SETTINGS,
      ...parsed,
      enabledPrayers: {
        ...DEFAULT_PRAYER_SETTINGS.enabledPrayers,
        ...(parsed.enabledPrayers || {}),
      },
    };
  } catch {
    return DEFAULT_PRAYER_SETTINGS;
  }
}

export function setLocalPrayerSettings(settings: PrayerNotificationSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    emitSettingsUpdated();
  } catch {
    // ignore storage quota failures
  }
}

export function getLocalLocationSettings(): PrayerLocationSettings {
  if (typeof window === "undefined") return DEFAULT_LOCATION_SETTINGS;
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return DEFAULT_LOCATION_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_LOCATION_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_LOCATION_SETTINGS;
  }
}

export function setLocalLocationSettings(location: PrayerLocationSettings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(location));
    emitSettingsUpdated();
  } catch {
    // ignore storage quota failures
  }
}

export function subscribeToPrayerSettings(
  userId: string | null | undefined,
  callback: (settings: PrayerNotificationSettings) => void
): () => void {
  callback(getLocalPrayerSettings());
  if (!userId) {
    return () => {};
  }

  const path = `users/${userId}/settings/azan`;
  const docRef = doc(db, "users", userId, "settings", "azan");
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const merged: PrayerNotificationSettings = {
          notificationsEnabled: Boolean(data?.notificationsEnabled),
          muezzin:
            typeof data?.muezzin === "string"
              ? data.muezzin
              : DEFAULT_PRAYER_SETTINGS.muezzin,
          soundEnabled:
            typeof data?.soundEnabled === "boolean"
              ? data.soundEnabled
              : DEFAULT_PRAYER_SETTINGS.soundEnabled,
          notifyMinutesBefore:
            typeof data?.notifyMinutesBefore === "number"
              ? data.notifyMinutesBefore
              : DEFAULT_PRAYER_SETTINGS.notifyMinutesBefore,
          enabledPrayers: {
            ...DEFAULT_PRAYER_SETTINGS.enabledPrayers,
            ...(data?.enabledPrayers || {}),
          },
        };
        setLocalPrayerSettings(merged);
        callback(merged);
      }
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      console.warn(`Unable to sync prayer settings (${path}):`, error);
    }
  );
}

export function subscribeToPrayerLocation(
  userId: string | null | undefined,
  callback: (location: PrayerLocationSettings) => void
): () => void {
  callback(getLocalLocationSettings());
  if (!userId) {
    return () => {};
  }

  const path = `users/${userId}/settings/location`;
  const docRef = doc(db, "users", userId, "settings", "location");
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        const merged: PrayerLocationSettings = {
          latitude:
            typeof data?.latitude === "number"
              ? data.latitude
              : DEFAULT_LOCATION_SETTINGS.latitude,
          longitude:
            typeof data?.longitude === "number"
              ? data.longitude
              : DEFAULT_LOCATION_SETTINGS.longitude,
          city:
            typeof data?.city === "string" && data.city
              ? data.city
              : DEFAULT_LOCATION_SETTINGS.city,
          country:
            typeof data?.country === "string"
              ? data.country
              : DEFAULT_LOCATION_SETTINGS.country,
          timezone:
            typeof data?.timezone === "string" && data.timezone
              ? data.timezone
              : DEFAULT_LOCATION_SETTINGS.timezone,
          method:
            typeof data?.method === "number"
              ? data.method
              : DEFAULT_LOCATION_SETTINGS.method,
        };
        setLocalLocationSettings(merged);
        callback(merged);
      }
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      console.warn(`Unable to sync prayer location (${path}):`, error);
    }
  );
}

export async function savePrayerSettings(
  userId: string | null | undefined,
  partial: Partial<PrayerNotificationSettings>
): Promise<PrayerNotificationSettings> {
  const current = getLocalPrayerSettings();
  const next: PrayerNotificationSettings = {
    ...current,
    ...partial,
    enabledPrayers: {
      ...current.enabledPrayers,
      ...(partial.enabledPrayers || {}),
    },
  };
  setLocalPrayerSettings(next);

  if (userId) {
    const path = `users/${userId}/settings/azan`;
    try {
      await setDoc(
        doc(db, "users", userId, "settings", "azan"),
        {
          muezzin: next.muezzin.slice(0, 100),
          enabledPrayers: next.enabledPrayers,
          notificationsEnabled: next.notificationsEnabled,
          soundEnabled: next.soundEnabled,
          notifyMinutesBefore: Math.min(60, Math.max(0, next.notifyMinutesBefore)),
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return next;
}

export async function savePrayerLocation(
  userId: string | null | undefined,
  location: PrayerLocationSettings
): Promise<PrayerLocationSettings> {
  setLocalLocationSettings(location);

  if (userId) {
    const path = `users/${userId}/settings/location`;
    try {
      await setDoc(
        doc(db, "users", userId, "settings", "location"),
        {
          latitude: location.latitude,
          longitude: location.longitude,
          timezone: location.timezone.slice(0, 100),
          city: location.city.slice(0, 120),
          country: location.country.slice(0, 120),
          method: location.method,
          updatedAt: Timestamp.now(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }

  return location;
}

const urlBase64ToUint8Array = (base64String: string) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export async function registerPrayerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register("/sw.js");
    await navigator.serviceWorker.ready;
    return registration;
  } catch {
    return null;
  }
}

export async function enableWebPushIfConfigured(
  userId: string | null | undefined
): Promise<{ webPushRegistered: boolean }> {
  if (!userId || typeof window === "undefined") {
    return { webPushRegistered: false };
  }
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return { webPushRegistered: false };
  }
  try {
    let vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) {
      const configSnap = await getDoc(doc(db, "config", "siteSettings"));
      vapidKey = configSnap.exists()
        ? (configSnap.data()?.vapidPublicKey as string | undefined)
        : undefined;
    }
    if (!vapidKey) {
      return { webPushRegistered: false };
    }
    const swRegistration = await registerPrayerServiceWorker();
    if (!swRegistration) {
      return { webPushRegistered: false };
    }
    let subscription = await swRegistration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });
    }
    const saveSub = httpsCallable(functions, "saveSubscription");
    await saveSub({ subscription: subscription.toJSON(), topic: "azan" });
    return { webPushRegistered: true };
  } catch {
    return { webPushRegistered: false };
  }
}

export function playPrayerChime() {
  if (typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // Warm C5-E5-G5 arpeggio chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(
        0.12,
        ctx.currentTime + idx * 0.16 + 0.04
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        ctx.currentTime + idx * 0.16 + 0.7
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.75);
    });
  } catch {
    // ignore audio autoplay restrictions
  }
}

export async function showPrayerNotification({
  title,
  body,
  tag,
  url = "/prayer-times",
  playSound = false,
}: {
  title: string;
  body: string;
  tag: string;
  url?: string;
  playSound?: boolean;
}): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }
  if (Notification.permission !== "granted") {
    return false;
  }

  if (playSound) {
    playPrayerChime();
  }

  try {
    const registration = await registerPrayerServiceWorker();
    if (registration && typeof registration.showNotification === "function") {
      await registration.showNotification(title, {
        body,
        icon: "/logo.svg",
        badge: "/logo.svg",
        tag,
        data: { url },
      });
      return true;
    }
  } catch {
    // Fallback to Notification constructor below
  }

  try {
    new Notification(title, {
      body,
      icon: "/logo.svg",
      tag,
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendTestPrayerNotification(
  language: "de" | "en",
  soundEnabled: boolean
): Promise<{ ok: boolean; reason?: "unsupported" | "denied" | "error" }> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return { ok: false, reason: "unsupported" };
  }

  let permission = Notification.permission;
  if (permission === "default") {
    permission = await Notification.requestPermission();
  }
  if (permission !== "granted") {
    return { ok: false, reason: "denied" };
  }

  const title =
    language === "de"
      ? "Nejat Pro • Test-Gebetsbenachrichtigung"
      : "Nejat Pro • Test Prayer Alert";
  const body =
    language === "de"
      ? "Push-Benachrichtigungen für die 5 täglichen Gebete sind aktiv."
      : "Push notifications for the 5 daily prayers are active and ready.";

  const sent = await showPrayerNotification({
    title,
    body,
    tag: `nejat-test-${Date.now()}`,
    url: "/azan",
    playSound: soundEnabled,
  });

  return sent ? { ok: true } : { ok: false, reason: "error" };
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export type DailyPrayerTimings = Record<PrayerKey, string>;

export async function fetchDailyPrayerTimings(
  location: PrayerLocationSettings
): Promise<DailyPrayerTimings | null> {
  const todayKey = getLocalDateKey();
  const cacheSignature = `${todayKey}|${location.latitude.toFixed(3)}|${location.longitude.toFixed(3)}|${location.method}`;

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(TIMINGS_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.signature === cacheSignature && parsed.timings) {
          return parsed.timings as DailyPrayerTimings;
        }
      }
    } catch {
      // ignore cache errors
    }
  }

  try {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings?latitude=${location.latitude}&longitude=${location.longitude}&method=${location.method}`
    );
    if (!res.ok) return null;
    const data = await res.json();
    const rawTimings = data?.data?.timings;
    if (data?.code !== 200 || !rawTimings) return null;

    const cleanTime = (val: unknown): string => {
      if (typeof val !== "string") return "00:00";
      const match = val.match(/(\d{1,2}:\d{2})/);
      return match ? match[1].padStart(5, "0") : "00:00";
    };

    const timings: DailyPrayerTimings = {
      Fajr: cleanTime(rawTimings.Fajr),
      Dhuhr: cleanTime(rawTimings.Dhuhr),
      Asr: cleanTime(rawTimings.Asr),
      Maghrib: cleanTime(rawTimings.Maghrib),
      Isha: cleanTime(rawTimings.Isha),
    };

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(
          TIMINGS_CACHE_KEY,
          JSON.stringify({ signature: cacheSignature, timings })
        );
      } catch {
        // ignore storage errors
      }
    }

    return timings;
  } catch {
    return null;
  }
}

function timeStringToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

export function getNextPrayerInfo(
  timings: DailyPrayerTimings | null,
  now: Date = new Date()
): {
  prayer: PrayerKey;
  time: string;
  minutesRemaining: number;
} | null {
  if (!timings) return null;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  for (const prayer of PRAYER_KEYS) {
    const time = timings[prayer];
    const prayerMinutes = timeStringToMinutes(time);
    if (prayerMinutes > nowMinutes) {
      return {
        prayer,
        time,
        minutesRemaining: prayerMinutes - nowMinutes,
      };
    }
  }

  // Next prayer is tomorrow's Fajr
  const fajrMinutes = timeStringToMinutes(timings.Fajr);
  return {
    prayer: "Fajr",
    time: timings.Fajr,
    minutesRemaining: 24 * 60 - nowMinutes + Math.max(0, fajrMinutes),
  };
}

export function hasFiredPrayerAlert(
  dateKey: string,
  prayer: PrayerKey,
  offsetMinutes: number
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(FIRED_NOTIFS_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, boolean>;
    return Boolean(map[`${dateKey}:${prayer}:${offsetMinutes}`]);
  } catch {
    return false;
  }
}

export function markFiredPrayerAlert(
  dateKey: string,
  prayer: PrayerKey,
  offsetMinutes: number
) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(FIRED_NOTIFS_KEY);
    const prev = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    // Prune entries not matching today to keep storage tiny
    const next: Record<string, boolean> = {};
    for (const [key, val] of Object.entries(prev)) {
      if (key.startsWith(`${dateKey}:`)) {
        next[key] = val;
      }
    }
    next[`${dateKey}:${prayer}:${offsetMinutes}`] = true;
    localStorage.setItem(FIRED_NOTIFS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function getDuePrayerAlert(
  timings: DailyPrayerTimings,
  settings: PrayerNotificationSettings,
  now: Date = new Date()
): { prayer: PrayerKey; time: string } | null {
  if (!settings.notificationsEnabled) return null;
  const dateKey = getLocalDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const offset = Math.max(0, Math.min(60, settings.notifyMinutesBefore || 0));

  for (const prayer of PRAYER_KEYS) {
    if (!settings.enabledPrayers[prayer]) continue;
    const prayerMinutes = timeStringToMinutes(timings[prayer]);
    if (prayerMinutes < 0) continue;

    const triggerMinutes = prayerMinutes - offset;
    // Fire within a 1-minute window [triggerMinutes, triggerMinutes + 1]
    if (
      nowMinutes >= triggerMinutes &&
      nowMinutes <= triggerMinutes + 1 &&
      !hasFiredPrayerAlert(dateKey, prayer, offset)
    ) {
      return { prayer, time: timings[prayer] };
    }
  }

  return null;
}
