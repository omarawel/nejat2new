"use client";

import { auth, db, functions } from "@/lib/firebase";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  setDoc,
  Timestamp,
} from "firebase/firestore";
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

export interface MuezzinOption {
  id: string;
  name: string;
  originDe: string;
  originEn: string;
  descriptionDe: string;
  descriptionEn: string;
  audioUrl: string;
  fajrAudioUrl?: string;
}

export const MUEZZIN_OPTIONS: MuezzinOption[] = [
  {
    id: "alafasy",
    name: "Mishary Rashid Alafasy",
    originDe: "Kuwait",
    originEn: "Kuwait",
    descriptionDe: "Klar, melodisch und weltweit beliebt",
    descriptionEn: "Clear, melodic, and widely beloved",
    audioUrl: "https://cdn.aladhan.com/audio/adhans/a9.mp3",
  },
  {
    id: "alafasy_dubai",
    name: "Mishary Alafasy (Dubai TV)",
    originDe: "VAE",
    originEn: "UAE",
    descriptionDe: "Ruhig, sanft und tiefgehend",
    descriptionEn: "Calm, resonant, and deeply moving",
    audioUrl: "https://cdn.aladhan.com/audio/adhans/a4.mp3",
  },
  {
    id: "mustafa_ozcan",
    name: "Hafiz Mustafa Özcan",
    originDe: "Türkei",
    originEn: "Turkey",
    descriptionDe: "Klassischer türkischer Maqam-Stil",
    descriptionEn: "Classic Turkish Maqam style",
    audioUrl: "https://cdn.aladhan.com/audio/adhans/a2.mp3",
  },
  {
    id: "mansour_alzahrani",
    name: "Mansour Al-Zahrani",
    originDe: "Saudi-Arabien",
    originEn: "Saudi Arabia",
    descriptionDe: "Kraftvoller Haram-Stil (inkl. Fajr-Azan)",
    descriptionEn: "Powerful Haram style (includes Fajr Adhan)",
    audioUrl: "https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3",
    fajrAudioUrl: "https://cdn.aladhan.com/audio/adhans/fajr/f2-mansour-al-zahrani.mp3",
  },
  {
    id: "alafasy_classic",
    name: "Mishary Alafasy (Klassisch)",
    originDe: "Kuwait",
    originEn: "Kuwait",
    descriptionDe: "Traditionelle Gebetsruf-Version",
    descriptionEn: "Traditional call to prayer version",
    audioUrl: "https://cdn.aladhan.com/audio/adhans/a7.mp3",
  },
];

const LEGACY_MUEZZIN_MAP: Record<string, string> = {
  ahmad_alnafees: "alafasy",
  abdulbasit: "alafasy",
  makkah: "mansour_alzahrani",
  hussary: "mustafa_ozcan",
};

export function normalizeMuezzinId(id?: string | null): string {
  if (!id) return "alafasy";
  const mapped = LEGACY_MUEZZIN_MAP[id] || id;
  return MUEZZIN_OPTIONS.some((m) => m.id === mapped) ? mapped : "alafasy";
}

export function getMuezzinById(id?: string | null): MuezzinOption {
  const normalized = normalizeMuezzinId(id);
  return MUEZZIN_OPTIONS.find((m) => m.id === normalized) || MUEZZIN_OPTIONS[0];
}

export interface PrayerNotificationSettings {
  notificationsEnabled: boolean;
  enabledPrayers: Record<PrayerKey, boolean>;
  muezzin: string;
  soundEnabled: boolean;
  notifyMinutesBefore: number;
  language?: "de" | "en";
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
export const AZAN_PLAYBACK_EVENT = "nejat-azan-playback-updated";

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
      muezzin: normalizeMuezzinId(parsed.muezzin),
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
          muezzin: normalizeMuezzinId(
            typeof data?.muezzin === "string"
              ? data.muezzin
              : DEFAULT_PRAYER_SETTINGS.muezzin
          ),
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
    muezzin: normalizeMuezzinId(partial.muezzin ?? current.muezzin),
    enabledPrayers: {
      ...current.enabledPrayers,
      ...(partial.enabledPrayers || {}),
    },
  };
  setLocalPrayerSettings(next);

  if (userId) {
    const path = `users/${userId}/settings/azan`;
    try {
      const payload: Record<string, unknown> = {
        muezzin: next.muezzin.slice(0, 100),
        enabledPrayers: next.enabledPrayers,
        notificationsEnabled: next.notificationsEnabled,
        soundEnabled: next.soundEnabled,
        notifyMinutesBefore: Math.min(60, Math.max(0, next.notifyMinutesBefore)),
        updatedAt: Timestamp.now(),
      };
      if (next.language === "de" || next.language === "en") {
        payload.language = next.language;
      }
      await setDoc(doc(db, "users", userId, "settings", "azan"), payload, {
        merge: true,
      });
    } catch (error) {
      console.warn(`Unable to persist prayer settings to cloud (${path}):`, error);
    }
  }

  // Always keep the 24/7 server push scheduler in sync (both signed-in and guest PWA devices)
  void syncRealtimePushScheduleToServer({
    azan: next,
    location: getLocalLocationSettings(),
    language: next.language || "de",
  });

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
      console.warn(`Unable to persist prayer location to cloud (${path}):`, error);
    }
  }

  // Keep server-side Azan timings synced with the updated location
  const currentSettings = getLocalPrayerSettings();
  if (currentSettings.notificationsEnabled) {
    void syncRealtimePushScheduleToServer({
      azan: currentSettings,
      location,
      language: currentSettings.language || "de",
    });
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

export function isIosNonStandalone(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isIos =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  const isStandalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    Boolean((navigator as unknown as { standalone?: boolean }).standalone);
  return !isStandalone;
}

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(fallback);
      });
  });
}

export async function registerPrayerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
    return null;
  }
  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
      updateViaCache: "none",
    });
    if (registration.active) {
      return registration;
    }
    const readyReg = await withTimeout<ServiceWorkerRegistration | null>(
      navigator.serviceWorker.ready,
      2500,
      registration
    );
    return readyReg || registration;
  } catch {
    return null;
  }
}

export interface WebPushRegisterResult {
  webPushRegistered: boolean;
  subscription: PushSubscriptionJSON | null;
  reason: "ok" | "no_vapid" | "unsupported" | "not_logged_in" | "ios_needs_pwa" | "error";
}

const PUSH_META_CACHE = "nejat-push-meta-v1";
const PENDING_SUB_CACHE_KEY = "/__nejat_pending_sub__";

export async function resolveVapidPublicKey(): Promise<string | null> {
  if (process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim()) {
    return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY.trim();
  }
  try {
    const res = await fetch("/api/push/vapid-key", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.publicKey === "string" && data.publicKey.trim()) {
        return data.publicKey.trim();
      }
    }
  } catch {
    // fallback to Firestore public siteSettings below
  }
  try {
    const configSnap = await getDoc(doc(db, "config", "siteSettings"));
    const key = configSnap.exists()
      ? (configSnap.data()?.vapidPublicKey as string | undefined)
      : undefined;
    if (key && key.trim()) {
      return key.trim();
    }
  } catch {
    // ignore read error
  }
  return null;
}

function uint8ArraysEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin";
  } catch {
    return "Europe/Berlin";
  }
}

async function computePushDeviceId(endpoint: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const encoded = new TextEncoder().encode(endpoint);
      const digest = await crypto.subtle.digest("SHA-256", encoded);
      const hex = Array.from(new Uint8Array(digest))
        .slice(0, 16)
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      return `dev_${hex}`;
    }
  } catch {
    // fall through to deterministic JS hash
  }
  let hash = 5381;
  for (let i = 0; i < endpoint.length; i++) {
    hash = ((hash << 5) + hash + endpoint.charCodeAt(i)) >>> 0;
  }
  return `dev_${hash.toString(16)}_${endpoint.length}`;
}

function extractPushKeys(
  subJson: PushSubscriptionJSON | null | undefined
): { endpoint: string; expirationTime: number | null; keys: { p256dh: string; auth: string } } | null {
  if (!subJson || typeof subJson.endpoint !== "string") return null;
  const endpoint = subJson.endpoint.trim();
  const p256dh = typeof subJson.keys?.p256dh === "string" ? subJson.keys.p256dh.trim() : "";
  const authKey = typeof subJson.keys?.auth === "string" ? subJson.keys.auth.trim() : "";
  if (!endpoint.startsWith("https://") || endpoint.length > 2000 || !p256dh || !authKey) {
    return null;
  }
  return {
    endpoint,
    expirationTime: typeof subJson.expirationTime === "number" ? subJson.expirationTime : null,
    keys: {
      p256dh,
      auth: authKey,
    },
  };
}

function cacheVapidKeyInServiceWorker(
  swRegistration: ServiceWorkerRegistration,
  vapidKey: string
) {
  try {
    const msg = { type: "CACHE_VAPID_KEY", publicKey: vapidKey };
    swRegistration.active?.postMessage(msg);
    swRegistration.waiting?.postMessage(msg);
    swRegistration.installing?.postMessage(msg);
    navigator.serviceWorker?.controller?.postMessage(msg);
  } catch {
    // ignore postMessage errors
  }
}

export async function persistPushDeviceToFirestore(
  userId: string,
  subJson: PushSubscriptionJSON,
  language: "de" | "en" = "de"
): Promise<boolean> {
  const valid = extractPushKeys(subJson);
  if (!valid) return false;

  try {
    const deviceId = await computePushDeviceId(valid.endpoint);
    const ua =
      typeof navigator !== "undefined" && navigator.userAgent
        ? navigator.userAgent.slice(0, 300)
        : "unknown";
    const platform =
      typeof navigator !== "undefined" && navigator.platform
        ? navigator.platform.slice(0, 80)
        : "web";

    await setDoc(doc(db, "users", userId, "pushDevices", deviceId), {
      endpoint: valid.endpoint,
      expirationTime: valid.expirationTime,
      keys: valid.keys,
      userAgent: ua,
      platform,
      language,
      updatedAt: Timestamp.now(),
    });
    return true;
  } catch (error) {
    console.warn("Unable to save push device to Firestore:", error);
    return false;
  }
}

export async function syncPendingSubscriptionFromSW(
  userId: string | null | undefined,
  language: "de" | "en" = "de"
): Promise<boolean> {
  if (typeof window === "undefined" || !("caches" in window)) {
    return false;
  }
  try {
    const cache = await caches.open(PUSH_META_CACHE);
    const res = await cache.match(PENDING_SUB_CACHE_KEY);
    if (!res) return false;
    const subJson = (await res.json()) as PushSubscriptionJSON;

    let saved = false;
    if (userId) {
      saved = await persistPushDeviceToFirestore(userId, subJson, language);
    }
    const serverRes = await syncRealtimePushScheduleToServer({
      subscription: subJson,
      azan: getLocalPrayerSettings(),
      location: getLocalLocationSettings(),
      language,
    });
    if (serverRes.ok) {
      saved = true;
    }

    if (saved) {
      await cache.delete(PENDING_SUB_CACHE_KEY);
      navigator.serviceWorker?.controller?.postMessage({
        type: "CLEAR_PENDING_SUBSCRIPTION",
      });
    }
    return saved;
  } catch {
    return false;
  }
}

export async function registerPushDeviceForUser(
  userId: string | null | undefined,
  language: "de" | "en" = "de"
): Promise<WebPushRegisterResult> {
  if (typeof window === "undefined") {
    return { webPushRegistered: false, subscription: null, reason: "unsupported" };
  }
  if (isIosNonStandalone()) {
    return { webPushRegistered: false, subscription: null, reason: "ios_needs_pwa" };
  }
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    return { webPushRegistered: false, subscription: null, reason: "unsupported" };
  }

  try {
    const vapidKey = await resolveVapidPublicKey();
    if (!vapidKey) {
      return { webPushRegistered: false, subscription: null, reason: "no_vapid" };
    }

    const swRegistration = await registerPrayerServiceWorker();
    if (!swRegistration || !swRegistration.pushManager) {
      return { webPushRegistered: false, subscription: null, reason: "unsupported" };
    }

    cacheVapidKeyInServiceWorker(swRegistration, vapidKey);

    const expectedKeyBytes = urlBase64ToUint8Array(vapidKey);
    let subscription = await swRegistration.pushManager.getSubscription();

    // If an existing subscription was created with a different VAPID key, rotate it cleanly
    if (subscription?.options?.applicationServerKey) {
      const existingBytes = new Uint8Array(subscription.options.applicationServerKey);
      if (!uint8ArraysEqual(existingBytes, expectedKeyBytes)) {
        await subscription.unsubscribe().catch(() => {});
        subscription = null;
      }
    }

    if (!subscription) {
      subscription = await swRegistration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: expectedKeyBytes,
      });
    }

    const subJson = subscription.toJSON();
    let deviceSaved = false;

    if (userId) {
      deviceSaved = await persistPushDeviceToFirestore(userId, subJson, language);
    }

    // Sync device subscription + Azan schedule to our persistent 24/7 server scheduler (works for both signed-in and guest PWA devices)
    const serverSync = await syncRealtimePushScheduleToServer({
      subscription: subJson,
      azan: getLocalPrayerSettings(),
      location: getLocalLocationSettings(),
      language,
    });

    const registered = Boolean(serverSync.ok || deviceSaved);
    return {
      webPushRegistered: registered,
      subscription: subJson,
      reason: registered ? "ok" : "error",
    };
  } catch (err) {
    console.warn("Web Push device registration failed:", err);
    return { webPushRegistered: false, subscription: null, reason: "error" };
  }
}

export async function saveTopicSubscription(
  userId: string | null | undefined,
  topic: string,
  options?: {
    time?: string;
    timezone?: string;
    language?: "de" | "en";
  }
): Promise<WebPushRegisterResult> {
  const lang = options?.language === "en" ? "en" : "de";
  const reg = await registerPushDeviceForUser(userId, lang);

  if (!userId) {
    // Guest PWA device: registerPushDeviceForUser already synced Azan schedule to /api/push/schedule
    if (topic !== "azan" && reg.subscription) {
      const syncRes = await syncRealtimePushScheduleToServer({
        subscription: reg.subscription,
        reminders: [
          {
            topic,
            enabled: true,
            time: options?.time || REMINDER_DEFAULT_META[topic]?.defaultTime || "08:00",
            timezone: (options?.timezone || getBrowserTimezone()).slice(0, 100),
            language: lang,
          },
        ],
        language: lang,
      });
      return {
        webPushRegistered: syncRes.ok || reg.webPushRegistered,
        subscription: reg.subscription,
        reason: syncRes.ok || reg.webPushRegistered ? "ok" : reg.reason,
      };
    }
    return reg;
  }
  if (!reg.subscription) {
    return reg;
  }

  const valid = extractPushKeys(reg.subscription);
  if (!valid) {
    return { webPushRegistered: false, subscription: reg.subscription, reason: "error" };
  }

  const timezone = (options?.timezone || getBrowserTimezone()).slice(0, 100);
  const topicDoc: Record<string, unknown> = {
    topic: topic.slice(0, 100),
    enabled: true,
    timezone,
    language: lang,
    endpoint: valid.endpoint,
    expirationTime: valid.expirationTime,
    keys: valid.keys,
    updatedAt: Timestamp.now(),
  };

  if (options?.time && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(options.time)) {
    topicDoc.time = options.time;
  }

  let persisted = false;
  try {
    await setDoc(doc(db, "users", userId, "subscriptionsByTopic", topic), topicDoc);
    persisted = true;
  } catch (error) {
    console.warn(`Unable to persist topic subscription (${topic}) via Firestore SDK:`, error);
  }

  if (!persisted) {
    try {
      const idToken = await auth.currentUser?.getIdToken();
      if (idToken) {
        const res = await fetch("/api/push/subscribe", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ subscription: reg.subscription, topic }),
        });
        if (res.ok) {
          persisted = true;
        }
      }
    } catch {
      // fallback to Cloud Function below
    }
  }

  if (!persisted) {
    try {
      const saveSub = httpsCallable(functions, "saveSubscription");
      await saveSub({ subscription: reg.subscription, topic });
      persisted = true;
    } catch {
      // Cloud Function may not be deployed in preview
    }
  }

  return {
    webPushRegistered: persisted || reg.webPushRegistered,
    subscription: reg.subscription,
    reason: persisted || reg.webPushRegistered ? "ok" : "error",
  };
}

export async function updateTopicScheduleTime(
  userId: string | null | undefined,
  topic: string,
  time: string,
  language: "de" | "en" = "de"
): Promise<boolean> {
  if (!userId || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(time)) {
    return false;
  }
  try {
    await setDoc(
      doc(db, "users", userId, "subscriptionsByTopic", topic),
      {
        topic: topic.slice(0, 100),
        enabled: true,
        time,
        timezone: getBrowserTimezone().slice(0, 100),
        language,
        updatedAt: Timestamp.now(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.warn(`Unable to update reminder time (${topic}):`, error);
    return false;
  }
}

export async function disableTopicSubscription(
  userId: string | null | undefined,
  topic: string
): Promise<boolean> {
  // IMPORTANT: Never call browser subscription.unsubscribe() here so other active reminders & Azan keep working!
  if (topic === "azan") {
    void syncRealtimePushScheduleToServer({
      azan: {
        ...getLocalPrayerSettings(),
        notificationsEnabled: false,
      },
      location: getLocalLocationSettings(),
    });
  } else {
    void syncRealtimePushScheduleToServer({
      reminders: [
        {
          topic,
          enabled: false,
          time: REMINDER_DEFAULT_META[topic]?.defaultTime || "08:00",
          timezone: getBrowserTimezone(),
          language: "de",
        },
      ],
    });
  }

  if (!userId) return true;
  try {
    await deleteDoc(doc(db, "users", userId, "subscriptionsByTopic", topic));
    return true;
  } catch (error) {
    console.warn(`Unable to disable topic subscription (${topic}):`, error);
    try {
      const unsubscribeFn = httpsCallable(functions, "unsubscribe");
      await unsubscribeFn({ topic });
      return true;
    } catch {
      return false;
    }
  }
}

export async function hasAnyActivePushTopics(userId: string): Promise<boolean> {
  try {
    const snap = await getDocs(collection(db, "users", userId, "subscriptionsByTopic"));
    return !snap.empty;
  } catch {
    return false;
  }
}

export async function enableWebPushIfConfigured(
  userId: string | null | undefined,
  language: "de" | "en" = "de"
): Promise<WebPushRegisterResult> {
  const res = await saveTopicSubscription(userId, "azan", {
    timezone: getLocalLocationSettings().timezone || getBrowserTimezone(),
    language,
  });

  if (res.subscription) {
    const serverSync = await syncRealtimePushScheduleToServer({
      subscription: res.subscription,
      azan: {
        ...getLocalPrayerSettings(),
        notificationsEnabled: true,
        language,
      },
      location: getLocalLocationSettings(),
      language,
    });
    if (serverSync.ok) {
      return {
        webPushRegistered: true,
        subscription: res.subscription,
        reason: "ok",
      };
    }
  }

  return res;
}

export async function sendTestReminderNotification(
  language: "de" | "en",
  topic: string,
  title: string,
  body: string,
  url: string
): Promise<{
  ok: boolean;
  via?: "webpush" | "local";
  reason?: "unsupported" | "ios_needs_pwa" | "denied" | "error";
}> {
  if (typeof window === "undefined") {
    return { ok: false, reason: "unsupported" };
  }
  if (isIosNonStandalone()) {
    return { ok: false, reason: "ios_needs_pwa" };
  }
  if (!("Notification" in window)) {
    return { ok: false, reason: "unsupported" };
  }

  let permission = Notification.permission;
  if (permission === "default") {
    try {
      permission = await Notification.requestPermission();
    } catch {
      return { ok: false, reason: "denied" };
    }
  }
  if (permission !== "granted") {
    return { ok: false, reason: "denied" };
  }

  try {
    const swReg = await registerPrayerServiceWorker();
    const existingSub = swReg?.pushManager
      ? await swReg.pushManager.getSubscription()
      : null;

    if (existingSub) {
      const idToken = await auth.currentUser?.getIdToken().catch(() => null);
      const res = await fetch("/api/push/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          subscription: existingSub.toJSON(),
          topic,
          title,
          body,
          url,
          soundEnabled: false,
        }),
      });
      if (res.ok) {
        return { ok: true, via: "webpush" };
      }
    }
  } catch {
    // fall back to local notification
  }

  const sent = await showPrayerNotification({
    title,
    body,
    tag: `nejat-reminder-test-${topic}-${Date.now()}`,
    url,
    playSound: false,
  });

  return sent ? { ok: true, via: "local" } : { ok: false, reason: "error" };
}

export interface TopicReminderSchedule {
  topic: string;
  enabled: boolean;
  time: string;
  timezone: string;
  language: "de" | "en";
}

export const REMINDER_DEFAULT_META: Record<
  string,
  {
    defaultTime: string;
    url: string;
    weekdays?: number[];
    de: { title: string; body: string };
    en: { title: string; body: string };
  }
> = {
  verse_of_day: {
    defaultTime: "08:00",
    url: "/verse-of-the-day",
    de: {
      title: "Nejat Pro • Vers des Tages",
      body: "Lies heute deinen inspirierenden Vers aus dem Heiligen Koran.",
    },
    en: {
      title: "Nejat Pro • Verse of the Day",
      body: "Read today’s inspiring verse from the Holy Quran.",
    },
  },
  hadith_of_day: {
    defaultTime: "12:30",
    url: "/hadith-of-the-day",
    de: {
      title: "Nejat Pro • Hadith des Tages",
      body: "Entdecke den heutigen Hadith des Propheten Muhammad (ﷺ).",
    },
    en: {
      title: "Nejat Pro • Hadith of the Day",
      body: "Discover today’s Hadith of the Prophet Muhammad (ﷺ).",
    },
  },
  morning_dhikr: {
    defaultTime: "07:00",
    url: "/dhikr",
    de: {
      title: "Nejat Pro • Morgen-Dhikr",
      body: "Beginne deinen Tag mit den Morgen-Adhkar und dem Gedenken an Allah.",
    },
    en: {
      title: "Nejat Pro • Morning Dhikr",
      body: "Start your day with the Morning Adhkar and remembrance of Allah.",
    },
  },
  evening_dhikr: {
    defaultTime: "18:00",
    url: "/dhikr",
    de: {
      title: "Nejat Pro • Abend-Dhikr",
      body: "Zeit für deine Abend-Adhkar zum Schutz und Frieden am Abend.",
    },
    en: {
      title: "Nejat Pro • Evening Dhikr",
      body: "Time for your Evening Adhkar for peace and protection tonight.",
    },
  },
  fasting_mondays_thursdays: {
    defaultTime: "20:00",
    url: "/reminders",
    weekdays: [0, 3],
    de: {
      title: "Nejat Pro • Sunna-Fasten morgen",
      body: "Erinnerung: Morgen ist Montag/Donnerstag – eine gesegnete Gelegenheit zum freiwilligen Fasten.",
    },
    en: {
      title: "Nejat Pro • Sunnah Fasting Tomorrow",
      body: "Reminder: Tomorrow is Monday/Thursday — a blessed opportunity for voluntary fasting.",
    },
  },
  surah_kahf_friday: {
    defaultTime: "09:30",
    url: "/quran",
    weekdays: [5],
    de: {
      title: "Nejat Pro • Sura Al-Kahf am Freitag",
      body: "Jumu’ah Mubarak! Vergiss heute nicht, Sura Al-Kahf zu rezitieren.",
    },
    en: {
      title: "Nejat Pro • Surah Al-Kahf on Friday",
      body: "Jumu’ah Mubarak! Remember to recite Surah Al-Kahf today.",
    },
  },
  daily_learning: {
    defaultTime: "19:00",
    url: "/islamic-education",
    de: {
      title: "Nejat Pro • Tägliche Lern-Session",
      body: "Nimm dir heute ein paar Minuten Zeit, um dein islamisches Wissen zu vertiefen.",
    },
    en: {
      title: "Nejat Pro • Daily Study Session",
      body: "Take a few minutes today to deepen your Islamic knowledge.",
    },
  },
  jummah_prep: {
    defaultTime: "10:30",
    url: "/prayer-times",
    weekdays: [5],
    de: {
      title: "Nejat Pro • Jumu’ah-Vorbereitung",
      body: "Zeit für Ghusl, schöne Kleidung, Parfüm, Salawat und den frühen Weg zur Moschee.",
    },
    en: {
      title: "Nejat Pro • Jumu’ah Preparation",
      body: "Time for Ghusl, clean attire, perfume, Salawat, and heading early to the mosque.",
    },
  },
};

export function subscribeToTopicSchedules(
  userId: string | null | undefined,
  callback: (reminders: TopicReminderSchedule[]) => void
): () => void {
  if (!userId) {
    callback([]);
    return () => {};
  }

  const colRef = collection(db, "users", userId, "subscriptionsByTopic");
  return onSnapshot(
    colRef,
    (snap) => {
      const list: TopicReminderSchedule[] = [];
      snap.forEach((docSnap) => {
        if (docSnap.id === "azan") return;
        const data = docSnap.data();
        const meta = REMINDER_DEFAULT_META[docSnap.id];
        if (!meta || data?.enabled === false) return;
        list.push({
          topic: docSnap.id,
          enabled: true,
          time:
            typeof data?.time === "string" && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(data.time)
              ? data.time
              : meta.defaultTime,
          timezone:
            typeof data?.timezone === "string" && data.timezone
              ? data.timezone
              : getBrowserTimezone(),
          language: data?.language === "en" ? "en" : "de",
        });
      });
      callback(list);
    },
    (error) => {
      if (!auth.currentUser || auth.currentUser.uid !== userId) return;
      console.warn("Unable to listen to reminder schedules:", error);
    }
  );
}

export async function syncRealtimePushScheduleToServer(options: {
  subscription?: PushSubscriptionJSON | null;
  azan?: PrayerNotificationSettings;
  location?: PrayerLocationSettings;
  reminders?: TopicReminderSchedule[];
  replaceReminders?: boolean;
  language?: "de" | "en";
}): Promise<{
  ok: boolean;
  vapidConfigured?: boolean;
  deviceCount?: number;
  azanEnabled?: boolean;
  persistedToFirestore?: boolean;
}> {
  if (typeof window === "undefined") return { ok: false };
  try {
    const idToken = await auth.currentUser?.getIdToken().catch(() => null);

    let subJson = options.subscription ?? null;
    if (!subJson && "serviceWorker" in navigator && "PushManager" in window) {
      const swReg = await registerPrayerServiceWorker();
      const existing = swReg?.pushManager
        ? await swReg.pushManager.getSubscription().catch(() => null)
        : null;
      if (existing) {
        subJson = existing.toJSON();
      }
    }

    // Must have either a signed-in token or a valid browser PushSubscription to register with server
    if (!idToken && !subJson) {
      return { ok: false };
    }

    const body: Record<string, unknown> = {};
    if (subJson) {
      body.subscription = subJson;
    }

    if (options.azan) {
      const loc = options.location || getLocalLocationSettings();
      body.azan = {
        enabled: options.azan.notificationsEnabled,
        enabledPrayers: options.azan.enabledPrayers,
        muezzin: options.azan.muezzin,
        soundEnabled: options.azan.soundEnabled,
        notifyMinutesBefore: options.azan.notifyMinutesBefore,
        language: options.language || options.azan.language || "de",
        location: {
          latitude: loc.latitude,
          longitude: loc.longitude,
          timezone: loc.timezone || getBrowserTimezone(),
          city: loc.city,
          method: loc.method,
        },
      };
    }

    if (Array.isArray(options.reminders)) {
      body.reminders = options.reminders;
      body.replaceReminders = options.replaceReminders === true;
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (idToken) {
      headers.Authorization = `Bearer ${idToken}`;
    }

    const res = await fetch("/api/push/schedule", {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    if (!res.ok) return { ok: false };
    const data = await res.json();
    return {
      ok: Boolean(data?.ok),
      vapidConfigured: Boolean(data?.vapidConfigured),
      deviceCount: typeof data?.deviceCount === "number" ? data.deviceCount : 0,
      azanEnabled: Boolean(data?.azanEnabled),
      persistedToFirestore: Boolean(data?.persistedToFirestore),
    };
  } catch {
    return { ok: false };
  }
}

const FIRED_REMINDERS_KEY = "nejat_reminder_fired_alerts";

export function hasFiredReminderAlert(
  dateKey: string,
  topic: string,
  time: string
): boolean {
  if (typeof window === "undefined") return false;
  try {
    const raw = localStorage.getItem(FIRED_REMINDERS_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, boolean>;
    return Boolean(map[`${dateKey}:${topic}:${time}`]);
  } catch {
    return false;
  }
}

export function markFiredReminderAlert(
  dateKey: string,
  topic: string,
  time: string
) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(FIRED_REMINDERS_KEY);
    const prev = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    const next: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(prev)) {
      if (k.startsWith(`${dateKey}:`)) next[k] = v;
    }
    next[`${dateKey}:${topic}:${time}`] = true;
    localStorage.setItem(FIRED_REMINDERS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function getDueReminderAlert(
  reminders: TopicReminderSchedule[],
  now: Date = new Date()
): TopicReminderSchedule | null {
  const dateKey = getLocalDateKey(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const weekday = now.getDay();

  for (const rem of reminders) {
    if (!rem.enabled) continue;
    const meta = REMINDER_DEFAULT_META[rem.topic];
    if (!meta) continue;
    if (meta.weekdays && !meta.weekdays.includes(weekday)) continue;

    const [hStr, mStr] = rem.time.split(":");
    const targetMinutes = Number(hStr) * 60 + Number(mStr);
    if (Number.isNaN(targetMinutes)) continue;

    const diff = (nowMinutes - targetMinutes + 1440) % 1440;
    if (diff >= 0 && diff <= 3 && !hasFiredReminderAlert(dateKey, rem.topic, rem.time)) {
      return rem;
    }
  }

  return null;
}

export interface AzanPlaybackState {
  isPlaying: boolean;
  isLoading: boolean;
  muezzinId: string | null;
  prayer: PrayerKey | "Test" | "Preview" | null;
  autoplayBlocked: boolean;
  error: boolean;
}

let activeAzanAudio: HTMLAudioElement | null = null;
let azanPlaybackState: AzanPlaybackState = {
  isPlaying: false,
  isLoading: false,
  muezzinId: null,
  prayer: null,
  autoplayBlocked: false,
  error: false,
};

function setAzanPlaybackState(next: Partial<AzanPlaybackState>) {
  azanPlaybackState = { ...azanPlaybackState, ...next };
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(AZAN_PLAYBACK_EVENT, { detail: azanPlaybackState })
    );
  }
}

export function getAzanPlaybackState(): AzanPlaybackState {
  return azanPlaybackState;
}

export function subscribeAzanPlayback(
  callback: (state: AzanPlaybackState) => void
): () => void {
  callback(azanPlaybackState);
  if (typeof window === "undefined") return () => {};
  const handler = () => callback(azanPlaybackState);
  window.addEventListener(AZAN_PLAYBACK_EVENT, handler);
  return () => window.removeEventListener(AZAN_PLAYBACK_EVENT, handler);
}

let audioUnlocked = false;
export function unlockAzanAudio() {
  if (typeof window === "undefined" || audioUnlocked) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
    }
    audioUnlocked = true;
  } catch {
    // ignore unlock failures
  }
}

export function stopAzanAudio() {
  if (activeAzanAudio) {
    try {
      activeAzanAudio.pause();
      activeAzanAudio.currentTime = 0;
      activeAzanAudio.removeAttribute("src");
      activeAzanAudio.load();
    } catch {
      // ignore cleanup errors
    }
    activeAzanAudio = null;
  }
  setAzanPlaybackState({
    isPlaying: false,
    isLoading: false,
    muezzinId: null,
    prayer: null,
    autoplayBlocked: false,
    error: false,
  });
}

export async function playAzanAudio(
  muezzinId?: string | null,
  options?: { prayer?: PrayerKey | "Test" | "Preview" }
): Promise<{ ok: boolean; blocked?: boolean }> {
  if (typeof window === "undefined") return { ok: false };

  const muezzin = getMuezzinById(muezzinId || getLocalPrayerSettings().muezzin);
  const prayer = options?.prayer ?? null;
  const audioSrc =
    prayer === "Fajr" && muezzin.fajrAudioUrl
      ? muezzin.fajrAudioUrl
      : muezzin.audioUrl;

  if (activeAzanAudio) {
    try {
      activeAzanAudio.pause();
      activeAzanAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAzanAudio = null;
  }

  setAzanPlaybackState({
    isPlaying: false,
    isLoading: true,
    muezzinId: muezzin.id,
    prayer,
    autoplayBlocked: false,
    error: false,
  });

  const audio = new Audio(audioSrc);
  audio.preload = "auto";
  audio.volume = 1;
  activeAzanAudio = audio;

  audio.addEventListener("playing", () => {
    if (activeAzanAudio !== audio) return;
    setAzanPlaybackState({
      isPlaying: true,
      isLoading: false,
      muezzinId: muezzin.id,
      prayer,
      autoplayBlocked: false,
      error: false,
    });
  });

  audio.addEventListener("ended", () => {
    if (activeAzanAudio !== audio) return;
    activeAzanAudio = null;
    setAzanPlaybackState({
      isPlaying: false,
      isLoading: false,
      muezzinId: null,
      prayer: null,
      autoplayBlocked: false,
      error: false,
    });
  });

  audio.addEventListener("error", () => {
    if (activeAzanAudio !== audio) return;
    activeAzanAudio = null;
    setAzanPlaybackState({
      isPlaying: false,
      isLoading: false,
      muezzinId: muezzin.id,
      prayer,
      autoplayBlocked: false,
      error: true,
    });
  });

  try {
    await audio.play();
    return { ok: true };
  } catch (err) {
    const isBlocked =
      err instanceof DOMException &&
      (err.name === "NotAllowedError" || err.name === "AbortError");
    setAzanPlaybackState({
      isPlaying: false,
      isLoading: false,
      muezzinId: muezzin.id,
      prayer,
      autoplayBlocked: isBlocked,
      error: !isBlocked,
    });
    return { ok: false, blocked: isBlocked };
  }
}

export async function showPrayerNotification({
  title,
  body,
  tag,
  url,
  playSound = true,
  muezzin,
  prayer,
}: {
  title: string;
  body: string;
  tag: string;
  url?: string;
  playSound?: boolean;
  muezzin?: string;
  prayer?: PrayerKey | "Test";
}): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }
  if (Notification.permission !== "granted") {
    return false;
  }

  const chosenMuezzin = getMuezzinById(
    muezzin || getLocalPrayerSettings().muezzin
  );
  const targetUrl =
    url ||
    `/azan?playAzan=1&muezzin=${encodeURIComponent(chosenMuezzin.id)}${
      prayer ? `&prayer=${encodeURIComponent(prayer)}` : ""
    }`;

  // Play the real Azan recording of the selected Muezzin (replaces gentle chime)
  if (playSound) {
    void playAzanAudio(chosenMuezzin.id, { prayer });
  }

  try {
    const registration = await registerPrayerServiceWorker();
    if (registration && typeof registration.showNotification === "function") {
      const notifData = {
        url: targetUrl,
        muezzin: chosenMuezzin.id,
        prayer: prayer || "",
        playAzan: playSound,
      };
      const fullOptions: NotificationOptions & {
        renotify?: boolean;
        vibrate?: number[];
      } = {
        body,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag,
        requireInteraction: true,
        renotify: true,
        silent: false,
        vibrate: [300, 150, 300, 150, 400],
        data: notifData,
      };

      try {
        await registration.showNotification(title, fullOptions);
        return true;
      } catch {
        // Retry with minimal universally-supported options (Safari / iOS PWA / older browsers)
        await registration.showNotification(title, {
          body,
          icon: "/icon-192.png",
          tag,
          data: notifData,
        });
        return true;
      }
    }
  } catch {
    // Fallback to Window Notification constructor below (desktop browsers)
  }

  try {
    const notif = new Notification(title, {
      body,
      icon: "/icon-192.png",
      tag,
    });
    notif.onclick = () => {
      window.focus();
      if (playSound) {
        void playAzanAudio(chosenMuezzin.id, { prayer });
      }
    };
    return true;
  } catch {
    return false;
  }
}

export async function sendTestPrayerNotification(
  language: "de" | "en",
  soundEnabled: boolean,
  muezzinId?: string,
  options?: {
    delaySeconds?: number;
    requireWebPush?: boolean;
  }
): Promise<{
  ok: boolean;
  via?: "webpush" | "local";
  scheduled?: boolean;
  error?: string;
  reason?: "unsupported" | "ios_needs_pwa" | "denied" | "webpush_failed" | "error";
}> {
  if (typeof window === "undefined") {
    return { ok: false, reason: "unsupported" };
  }
  if (isIosNonStandalone()) {
    return { ok: false, reason: "ios_needs_pwa" };
  }
  if (!("Notification" in window)) {
    return { ok: false, reason: "unsupported" };
  }

  unlockAzanAudio();

  let permission = Notification.permission;
  if (permission === "default") {
    try {
      permission = await Notification.requestPermission();
    } catch {
      return { ok: false, reason: "denied" };
    }
  }
  if (permission !== "granted") {
    return { ok: false, reason: "denied" };
  }

  const chosenMuezzin = getMuezzinById(
    muezzinId || getLocalPrayerSettings().muezzin
  );

  const delaySeconds =
    typeof options?.delaySeconds === "number" && options.delaySeconds > 0
      ? Math.min(20, Math.round(options.delaySeconds))
      : 0;

  const title =
    delaySeconds > 0
      ? language === "de"
        ? "Nejat Pro • Hintergrund-Azan-Test"
        : "Nejat Pro • Background Adhan Test"
      : language === "de"
      ? "Nejat Pro • Azan-Push-Test"
      : "Nejat Pro • Adhan Push Test";

  const body =
    delaySeconds > 0
      ? language === "de"
        ? `Erfolgreich! Hintergrund-Push funktioniert (Muezzin: ${chosenMuezzin.name}).`
        : `Success! Background push works outside the app (Muezzin: ${chosenMuezzin.name}).`
      : language === "de"
      ? soundEnabled
        ? `Azan von ${chosenMuezzin.name} wird abgespielt.`
        : `Gebetszeit-Push aktiv (Muezzin: ${chosenMuezzin.name}).`
      : soundEnabled
      ? `Playing Adhan by ${chosenMuezzin.name}.`
      : `Prayer push alerts active (Muezzin: ${chosenMuezzin.name}).`;

  let lastServerError: string | undefined;

  // Attempt true end-to-end Web Push test via Service Worker & server (works for both signed-in and guest PWA devices)
  try {
    const swReg = await registerPrayerServiceWorker();
    let existingSub = swReg?.pushManager
      ? await swReg.pushManager.getSubscription()
      : null;

    if (!existingSub) {
      const reg = await registerPushDeviceForUser(auth.currentUser?.uid, language);
      if (reg.subscription && swReg?.pushManager) {
        existingSub = await swReg.pushManager.getSubscription();
      }
    }

    if (existingSub) {
      const idToken = await auth.currentUser?.getIdToken().catch(() => null);
      const res = await fetch("/api/push/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          subscription: existingSub.toJSON(),
          title,
          body,
          muezzin: chosenMuezzin.id,
          soundEnabled,
          delaySeconds,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        if (soundEnabled && delaySeconds === 0) {
          void playAzanAudio(chosenMuezzin.id, { prayer: "Test" });
        }
        return {
          ok: true,
          via: "webpush",
          scheduled: Boolean(data?.scheduled),
        };
      }
      if (typeof data?.error === "string" && data.error) {
        lastServerError = data.error;
      } else {
        lastServerError = `HTTP ${res.status}`;
      }
    } else {
      lastServerError = "No active browser PushSubscription.";
    }
  } catch (err) {
    lastServerError = err instanceof Error ? err.message : "Network error";
  }

  if (options?.requireWebPush || delaySeconds > 0) {
    return { ok: false, reason: "webpush_failed", error: lastServerError };
  }

  const sent = await showPrayerNotification({
    title,
    body,
    tag: `nejat-test-${Date.now()}`,
    playSound: soundEnabled,
    muezzin: chosenMuezzin.id,
    prayer: "Test",
  });

  return sent
    ? { ok: true, via: "local", error: lastServerError }
    : { ok: false, reason: "error", error: lastServerError };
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

    const triggerMinutes = (prayerMinutes - offset + 1440) % 1440;
    const diff = (nowMinutes - triggerMinutes + 1440) % 1440;
    // Allow a 5-minute catch-up window so background-tab timer throttling never drops a prayer
    if (diff >= 0 && diff <= 5 && !hasFiredPrayerAlert(dateKey, prayer, offset)) {
      return { prayer, time: timings[prayer] };
    }
  }

  return null;
}

export function getNextPrayerTriggerMs(
  timings: DailyPrayerTimings,
  settings: PrayerNotificationSettings,
  now: Date = new Date()
): number | null {
  if (!settings.notificationsEnabled) return null;
  const offset = Math.max(0, Math.min(60, settings.notifyMinutesBefore || 0));
  const nowMs = now.getTime();
  let minDelay: number | null = null;

  for (const prayer of PRAYER_KEYS) {
    if (!settings.enabledPrayers[prayer]) continue;
    const prayerMinutes = timeStringToMinutes(timings[prayer]);
    if (prayerMinutes < 0) continue;

    const triggerMinutes = (prayerMinutes - offset + 1440) % 1440;
    const triggerDate = new Date(now);
    triggerDate.setHours(Math.floor(triggerMinutes / 60), triggerMinutes % 60, 0, 0);
    if (triggerDate.getTime() <= nowMs) {
      triggerDate.setDate(triggerDate.getDate() + 1);
    }
    const delay = triggerDate.getTime() - nowMs;
    if (minDelay === null || delay < minDelay) {
      minDelay = delay;
    }
  }

  return minDelay;
}
