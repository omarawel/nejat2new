import fs from 'fs';
import os from 'os';
import path from 'path';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from './firebase-admin';
import {
  computeGuestScheduleId,
  getVapidConfig,
  sanitizeTopic,
  sendWebPushNotification,
  validatePushSubscription,
  type ValidPushSubscription,
} from './push-server';

export interface ScheduledAzanConfig {
  enabled: boolean;
  enabledPrayers: Record<string, boolean>;
  muezzin: string;
  soundEnabled: boolean;
  notifyMinutesBefore: number;
  language: 'de' | 'en';
  location: {
    latitude: number;
    longitude: number;
    timezone: string;
    city: string;
    method: number;
  };
  lastSentPrayerKey?: string;
}

export interface ScheduledReminderConfig {
  topic: string;
  enabled: boolean;
  time: string; // HH:mm
  timezone: string;
  language: 'de' | 'en';
  lastSentKey?: string;
}

export interface UserPushScheduleRecord {
  uid: string; // scheduleId: "user_<uid>" or "guest_<hash>"
  authUid?: string | null;
  devices: ValidPushSubscription[];
  azan?: ScheduledAzanConfig;
  reminders: Record<string, ScheduledReminderConfig>;
  updatedAt: number;
}

const MUEZZIN_NAMES: Record<string, string> = {
  alafasy: 'Mishary Rashid Alafasy',
  alafasy_dubai: 'Mishary Alafasy (Dubai TV)',
  mustafa_ozcan: 'Hafiz Mustafa Özcan',
  mansour_alzahrani: 'Mansour Al-Zahrani',
  alafasy_classic: 'Mishary Alafasy',
  makkah: 'Mansour Al-Zahrani',
  hussary: 'Hafiz Mustafa Özcan',
};

interface ReminderTemplate {
  defaultTime: string;
  url: string;
  weekdays?: number[];
  de: { title: string; body: string };
  en: { title: string; body: string };
}

const REMINDER_TEMPLATES: Record<string, ReminderTemplate> = {
  verse_of_day: {
    defaultTime: '08:00',
    url: '/verse-of-the-day',
    de: {
      title: 'Nejat Pro • Vers des Tages',
      body: 'Lies heute deinen inspirierenden Vers aus dem Heiligen Koran.',
    },
    en: {
      title: 'Nejat Pro • Verse of the Day',
      body: 'Read today’s inspiring verse from the Holy Quran.',
    },
  },
  hadith_of_day: {
    defaultTime: '12:30',
    url: '/hadith-of-the-day',
    de: {
      title: 'Nejat Pro • Hadith des Tages',
      body: 'Entdecke den heutigen Hadith des Propheten Muhammad (ﷺ).',
    },
    en: {
      title: 'Nejat Pro • Hadith of the Day',
      body: 'Discover today’s Hadith of the Prophet Muhammad (ﷺ).',
    },
  },
  morning_dhikr: {
    defaultTime: '07:00',
    url: '/dhikr',
    de: {
      title: 'Nejat Pro • Morgen-Dhikr',
      body: 'Beginne deinen Tag mit den Morgen-Adhkar und dem Gedenken an Allah.',
    },
    en: {
      title: 'Nejat Pro • Morning Dhikr',
      body: 'Start your day with the Morning Adhkar and remembrance of Allah.',
    },
  },
  evening_dhikr: {
    defaultTime: '18:00',
    url: '/dhikr',
    de: {
      title: 'Nejat Pro • Abend-Dhikr',
      body: 'Zeit für deine Abend-Adhkar zum Schutz und Frieden am Abend.',
    },
    en: {
      title: 'Nejat Pro • Evening Dhikr',
      body: 'Time for your Evening Adhkar for peace and protection tonight.',
    },
  },
  fasting_mondays_thursdays: {
    defaultTime: '20:00',
    url: '/reminders',
    weekdays: [0, 3],
    de: {
      title: 'Nejat Pro • Sunna-Fasten morgen',
      body: 'Erinnerung: Morgen ist Montag/Donnerstag – eine gesegnete Gelegenheit zum freiwilligen Fasten.',
    },
    en: {
      title: 'Nejat Pro • Sunnah Fasting Tomorrow',
      body: 'Reminder: Tomorrow is Monday/Thursday — a blessed opportunity for voluntary fasting.',
    },
  },
  surah_kahf_friday: {
    defaultTime: '09:30',
    url: '/quran',
    weekdays: [5],
    de: {
      title: 'Nejat Pro • Sura Al-Kahf am Freitag',
      body: 'Jumu’ah Mubarak! Vergiss heute nicht, Sura Al-Kahf zu rezitieren.',
    },
    en: {
      title: 'Nejat Pro • Surah Al-Kahf on Friday',
      body: 'Jumu’ah Mubarak! Remember to recite Surah Al-Kahf today.',
    },
  },
  daily_learning: {
    defaultTime: '19:00',
    url: '/islamic-education',
    de: {
      title: 'Nejat Pro • Tägliche Lern-Session',
      body: 'Nimm dir heute ein paar Minuten Zeit, um dein islamisches Wissen zu vertiefen.',
    },
    en: {
      title: 'Nejat Pro • Daily Study Session',
      body: 'Take a few minutes today to deepen your Islamic knowledge.',
    },
  },
  jummah_prep: {
    defaultTime: '10:30',
    url: '/prayer-times',
    weekdays: [5],
    de: {
      title: 'Nejat Pro • Jumu’ah-Vorbereitung',
      body: 'Zeit für Ghusl, schöne Kleidung, Parfüm, Salawat und den frühen Weg zur Moschee.',
    },
    en: {
      title: 'Nejat Pro • Jumu’ah Preparation',
      body: 'Time for Ghusl, clean attire, perfume, Salawat, and heading early to the mosque.',
    },
  },
};

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

const PUSH_SCHEDULES_COLLECTION = 'pushSchedules';
const STORE_FILE = path.resolve(os.tmpdir(), 'nejat-realtime-push-schedules.json');
const MAX_DEVICES_PER_USER = 10;
const TICK_INTERVAL_MS = 20_000;
const FIRESTORE_SYNC_INTERVAL_MS = 60_000;

interface GlobalSchedulerState {
  schedules: Map<string, UserPushScheduleRecord>;
  timingsCache: Map<string, { timings: Record<string, string>; fetchedAt: number }>;
  loadedDisk: boolean;
  lastFirestoreSyncAt: number;
  firestoreUnavailable: boolean;
  timer: ReturnType<typeof setInterval> | null;
  tickInProgress: boolean;
}

const globalKey = '__nejatRealtimePushScheduler__' as const;

function isFirestorePermissionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const e = err as { code?: unknown; message?: unknown };
  if (e.code === 7 || e.code === 'permission-denied' || e.code === 'PERMISSION_DENIED') {
    return true;
  }
  const msg = typeof e.message === 'string' ? e.message : '';
  return (
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('Missing or insufficient permissions') ||
    msg.includes('Could not load the default credentials')
  );
}

function getState(): GlobalSchedulerState {
  const g = globalThis as unknown as Record<string, GlobalSchedulerState | undefined>;
  if (!g[globalKey]) {
    g[globalKey] = {
      schedules: new Map(),
      timingsCache: new Map(),
      loadedDisk: false,
      lastFirestoreSyncAt: 0,
      firestoreUnavailable: false,
      timer: null,
      tickInProgress: false,
    };
  }
  return g[globalKey]!;
}

function normalizeRecord(scheduleId: string, raw: Record<string, unknown>): UserPushScheduleRecord | null {
  const rawDevices = Array.isArray(raw.devices) ? raw.devices : [];
  const validDevices = rawDevices
    .map((d) => validatePushSubscription(d))
    .filter((d): d is ValidPushSubscription => Boolean(d))
    .slice(-MAX_DEVICES_PER_USER);

  const rawAzan = raw.azan && typeof raw.azan === 'object' ? (raw.azan as ScheduledAzanConfig) : undefined;
  const rawReminders =
    raw.reminders && typeof raw.reminders === 'object'
      ? (raw.reminders as Record<string, ScheduledReminderConfig>)
      : {};

  return {
    uid: typeof raw.uid === 'string' && raw.uid ? raw.uid : scheduleId,
    authUid: typeof raw.authUid === 'string' ? raw.authUid : null,
    devices: validDevices,
    azan: rawAzan,
    reminders: rawReminders,
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
  };
}

function loadFromDisk(state: GlobalSchedulerState) {
  if (state.loadedDisk) return;
  state.loadedDisk = true;
  try {
    if (!fs.existsSync(STORE_FILE)) return;
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, Record<string, unknown>>;
    if (parsed && typeof parsed === 'object') {
      for (const [id, rec] of Object.entries(parsed)) {
        if (rec && typeof rec === 'object') {
          const normalized = normalizeRecord(id, rec);
          if (normalized) {
            state.schedules.set(id, normalized);
          }
        }
      }
    }
  } catch {
    // ignore corrupt/unavailable temp cache
  }
}

function saveToDisk(state: GlobalSchedulerState) {
  try {
    const obj: Record<string, UserPushScheduleRecord> = {};
    for (const [uid, rec] of state.schedules.entries()) {
      obj[uid] = rec;
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(obj), { mode: 0o600 });
  } catch {
    // ignore filesystem errors in read-only runtimes
  }
}

async function persistScheduleToFirestore(scheduleId: string, rec: UserPushScheduleRecord): Promise<boolean> {
  const state = getState();
  if (state.firestoreUnavailable) return false;
  try {
    const db = getAdminFirestore();
    const docData: Record<string, unknown> = {
      uid: rec.uid,
      authUid: rec.authUid ?? null,
      devices: rec.devices,
      reminders: rec.reminders,
      updatedAt: rec.updatedAt,
      updatedAtTs: Timestamp.now(),
    };
    if (rec.azan) {
      docData.azan = rec.azan;
    }
    await db.collection(PUSH_SCHEDULES_COLLECTION).doc(scheduleId).set(docData, { merge: true });
    return true;
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      state.firestoreUnavailable = true;
    }
    return false;
  }
}

async function syncSchedulesFromFirestore(state: GlobalSchedulerState, force = false): Promise<void> {
  if (state.firestoreUnavailable) return;
  const now = Date.now();
  if (!force && now - state.lastFirestoreSyncAt < FIRESTORE_SYNC_INTERVAL_MS) {
    return;
  }
  state.lastFirestoreSyncAt = now;

  try {
    const db = getAdminFirestore();
    const snap = await db.collection(PUSH_SCHEDULES_COLLECTION).get();
    for (const docSnap of snap.docs) {
      const normalized = normalizeRecord(docSnap.id, docSnap.data() as Record<string, unknown>);
      if (!normalized) continue;

      const existing = state.schedules.get(docSnap.id);
      if (!existing || normalized.updatedAt >= existing.updatedAt) {
        // Preserve whichever lastSentPrayerKey is already recorded if newer
        if (existing?.azan?.lastSentPrayerKey && normalized.azan && !normalized.azan.lastSentPrayerKey) {
          normalized.azan.lastSentPrayerKey = existing.azan.lastSentPrayerKey;
        }
        state.schedules.set(docSnap.id, normalized);
      }
    }
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      state.firestoreUnavailable = true;
    }
  }
}

async function claimAzanSendKey(
  scheduleId: string,
  sentKey: string,
  authUid?: string | null
): Promise<boolean> {
  const state = getState();
  if (state.firestoreUnavailable) return true;
  try {
    const db = getAdminFirestore();
    const docRef = db.collection(PUSH_SCHEDULES_COLLECTION).doc(scheduleId);
    const claimed = await db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists) return true;
      const data = snap.data() as Record<string, unknown> | undefined;
      const azan = data?.azan as Record<string, unknown> | undefined;
      if (azan?.lastSentPrayerKey === sentKey) {
        return false;
      }
      tx.set(
        docRef,
        {
          azan: {
            ...(azan || {}),
            lastSentPrayerKey: sentKey,
          },
          updatedAt: Date.now(),
          updatedAtTs: Timestamp.now(),
        },
        { merge: true }
      );
      return true;
    });

    if (claimed && authUid) {
      // Mirror lastSentPrayerKey to users/{uid}/settings/azan so Cloud Functions won't double-send
      await db
        .collection('users')
        .doc(authUid)
        .collection('settings')
        .doc('azan')
        .set({ lastSentPrayerKey: sentKey, updatedAt: Timestamp.now() }, { merge: true })
        .catch(() => {});
    }

    return claimed;
  } catch {
    // If Admin Firestore is unavailable, allow in-memory dedup to proceed
    return true;
  }
}

async function claimReminderSendKey(
  scheduleId: string,
  topicKey: string,
  sentKey: string,
  authUid?: string | null
): Promise<boolean> {
  const state = getState();
  if (state.firestoreUnavailable) return true;
  try {
    const db = getAdminFirestore();
    const docRef = db.collection(PUSH_SCHEDULES_COLLECTION).doc(scheduleId);
    const claimed = await db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists) return true;
      const data = snap.data() as Record<string, unknown> | undefined;
      const reminders = (data?.reminders as Record<string, Record<string, unknown>> | undefined) || {};
      const currentRem = reminders[topicKey];
      if (currentRem?.lastSentKey === sentKey) {
        return false;
      }
      tx.set(
        docRef,
        {
          reminders: {
            ...reminders,
            [topicKey]: {
              ...(currentRem || {}),
              lastSentKey: sentKey,
            },
          },
          updatedAt: Date.now(),
          updatedAtTs: Timestamp.now(),
        },
        { merge: true }
      );
      return true;
    });

    if (claimed && authUid) {
      await db
        .collection('users')
        .doc(authUid)
        .collection('subscriptionsByTopic')
        .doc(topicKey)
        .set({ lastSentKey: sentKey, updatedAt: Timestamp.now() }, { merge: true })
        .catch(() => {});
    }

    return claimed;
  } catch {
    return true;
  }
}

function getLocalTimeInfo(date: Date, timezone?: string) {
  const tz = timezone || 'Europe/Berlin';
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'short',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const hour = Number(get('hour')) % 24;
    const minute = Number(get('minute'));
    const day = get('day');
    const month = get('month');
    const year = get('year');
    const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
    return {
      minutes: hour * 60 + minute,
      aladhanDate: `${day}-${month}-${year}`,
      dateKey: `${year}-${month}-${day}`,
      weekday: WEEKDAY_MAP[weekdayStr] ?? date.getUTCDay(),
    };
  } catch {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return {
      minutes: date.getUTCHours() * 60 + date.getUTCMinutes(),
      aladhanDate: `${d}-${m}-${y}`,
      dateKey: `${y}-${m}-${d}`,
      weekday: date.getUTCDay(),
    };
  }
}

function parseHHMMToMinutes(rawTime: string): number {
  const match = rawTime.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return -1;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return -1;
  return h * 60 + m;
}

async function fetchPrayerTimingsCached(
  state: GlobalSchedulerState,
  aladhanDate: string,
  latitude: number,
  longitude: number,
  method: number
): Promise<Record<string, string> | null> {
  const cacheKey = `${aladhanDate}|${latitude.toFixed(2)}|${longitude.toFixed(2)}|${method}`;
  const cached = state.timingsCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < 6 * 60 * 60 * 1000) {
    return cached.timings;
  }

  try {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${aladhanDate}?latitude=${latitude}&longitude=${longitude}&method=${method}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const timings = data?.code === 200 ? (data.data?.timings as Record<string, string>) : null;
    if (timings) {
      if (state.timingsCache.size > 200) {
        state.timingsCache.clear();
      }
      state.timingsCache.set(cacheKey, { timings, fetchedAt: Date.now() });
    }
    return timings;
  } catch {
    return null;
  }
}

async function sendToUserDevices(
  rec: UserPushScheduleRecord,
  payload: Record<string, unknown>,
  ttlSeconds = 1800
): Promise<{ sent: number; changed: boolean }> {
  if (rec.devices.length === 0) return { sent: 0, changed: false };

  let sent = 0;
  const expiredEndpoints = new Set<string>();

  await Promise.all(
    rec.devices.map(async (sub) => {
      const res = await sendWebPushNotification(sub, payload, { ttlSeconds });
      if (res.ok) {
        sent += 1;
      } else if (res.statusCode === 404 || res.statusCode === 410) {
        expiredEndpoints.add(sub.endpoint);
      }
    })
  );

  let changed = false;
  if (expiredEndpoints.size > 0) {
    rec.devices = rec.devices.filter((d) => !expiredEndpoints.has(d.endpoint));
    changed = true;
  }

  return { sent, changed };
}

export async function runRealtimePushTick(options?: {
  forceSync?: boolean;
}): Promise<{ checked: number; sent: number; activeSchedules: number }> {
  const state = getState();
  loadFromDisk(state);

  if (state.tickInProgress) {
    return { checked: 0, sent: 0, activeSchedules: state.schedules.size };
  }
  state.tickInProgress = true;

  let checked = 0;
  let totalSent = 0;

  try {
    await syncSchedulesFromFirestore(state, options?.forceSync === true);

    if (state.schedules.size === 0) {
      return { checked: 0, sent: 0, activeSchedules: 0 };
    }

    const vapid = await getVapidConfig();
    if (!vapid.publicKey || !vapid.privateKey) {
      return { checked: 0, sent: 0, activeSchedules: state.schedules.size };
    }

    const now = new Date();
    let dirty = false;

    for (const [scheduleId, rec] of state.schedules.entries()) {
      if (rec.devices.length === 0) continue;
      checked += 1;
      let recordChanged = false;

      // 1. Check 5 daily prayers (Azan)
      if (rec.azan?.enabled) {
        const azan = rec.azan;
        const localInfo = getLocalTimeInfo(now, azan.location.timezone);
        const timings = await fetchPrayerTimingsCached(
          state,
          localInfo.aladhanDate,
          azan.location.latitude,
          azan.location.longitude,
          azan.location.method
        );

        if (timings) {
          const offset = Math.max(0, Math.min(60, azan.notifyMinutesBefore || 0));
          const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

          for (const prayer of prayers) {
            if (!azan.enabledPrayers[prayer]) continue;
            const rawTime = String(timings[prayer] || '').slice(0, 5);
            const prayerMin = parseHHMMToMinutes(rawTime);
            if (prayerMin < 0) continue;

            const triggerMin = (prayerMin - offset + 1440) % 1440;
            const diff = (localInfo.minutes - triggerMin + 1440) % 1440;
            const sentKey = `${localInfo.dateKey}:${prayer}:${offset}`;

            if (diff >= 0 && diff <= 4 && azan.lastSentPrayerKey !== sentKey) {
              const claimed = await claimAzanSendKey(scheduleId, sentKey, rec.authUid);
              if (!claimed) {
                azan.lastSentPrayerKey = sentKey;
                continue;
              }

              const muezzinName = MUEZZIN_NAMES[azan.muezzin] || 'Mishary Rashid Alafasy';
              const azanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(
                azan.muezzin
              )}&prayer=${encodeURIComponent(prayer)}`;

              const title =
                azan.language === 'en'
                  ? offset > 0
                    ? `In ${offset} min: ${prayer} Prayer (${rawTime})`
                    : `${prayer} Prayer Time (${rawTime})`
                  : offset > 0
                    ? `In ${offset} Min: ${prayer}-Gebet (${rawTime})`
                    : `${prayer} Gebetszeit (${rawTime})`;

              const body =
                azan.language === 'en'
                  ? `Hayya 'alas-Salah! Adhan: ${muezzinName}`
                  : `Hayya 'alas-Salah! Azan: ${muezzinName}`;

              const res = await sendToUserDevices(
                rec,
                {
                  title,
                  body,
                  icon: '/icon-192.png',
                  badge: '/icon-192.png',
                  tag: `nejat-prayer-${localInfo.dateKey}-${prayer}`,
                  topic: 'azan',
                  muezzin: azan.muezzin,
                  prayer,
                  soundEnabled: azan.soundEnabled,
                  url: azanUrl,
                  data: {
                    url: azanUrl,
                    topic: 'azan',
                    muezzin: azan.muezzin,
                    prayer,
                    soundEnabled: azan.soundEnabled,
                  },
                },
                3600
              );

              if (res.sent > 0) {
                totalSent += res.sent;
                azan.lastSentPrayerKey = sentKey;
                dirty = true;
              }
              if (res.changed) {
                recordChanged = true;
                dirty = true;
              }
            }
          }
        }
      }

      // 2. Check all 8 scheduled Islamic Reminders
      for (const [topicKey, rem] of Object.entries(rec.reminders || {})) {
        if (!rem.enabled) continue;
        const tpl = REMINDER_TEMPLATES[topicKey];
        if (!tpl) continue;

        const targetTime = rem.time || tpl.defaultTime;
        const targetMin = parseHHMMToMinutes(targetTime);
        if (targetMin < 0) continue;

        const localInfo = getLocalTimeInfo(now, rem.timezone);
        if (tpl.weekdays && !tpl.weekdays.includes(localInfo.weekday)) {
          continue;
        }

        const diff = (localInfo.minutes - targetMin + 1440) % 1440;
        const sentKey = `${localInfo.dateKey}:${topicKey}:${targetTime}`;

        if (diff >= 0 && diff <= 4 && rem.lastSentKey !== sentKey) {
          const claimed = await claimReminderSendKey(scheduleId, topicKey, sentKey, rec.authUid);
          if (!claimed) {
            rem.lastSentKey = sentKey;
            continue;
          }

          const localized = tpl[rem.language === 'en' ? 'en' : 'de'];
          const res = await sendToUserDevices(
            rec,
            {
              title: localized.title,
              body: localized.body,
              icon: '/icon-192.png',
              badge: '/icon-192.png',
              tag: `nejat-reminder-${localInfo.dateKey}-${topicKey}`,
              topic: topicKey,
              soundEnabled: false,
              url: tpl.url,
              data: {
                url: tpl.url,
                topic: topicKey,
                soundEnabled: false,
              },
            },
            7200
          );

          if (res.sent > 0) {
            totalSent += res.sent;
            rem.lastSentKey = sentKey;
            dirty = true;
          }
          if (res.changed) {
            recordChanged = true;
            dirty = true;
          }
        }
      }

      if (recordChanged) {
        rec.updatedAt = Date.now();
        await persistScheduleToFirestore(scheduleId, rec);
      }
    }

    if (dirty) {
      saveToDisk(state);
    }
  } catch (err) {
    console.warn('Real-time push scheduler tick error:', err);
  } finally {
    state.tickInProgress = false;
  }

  return { checked, sent: totalSent, activeSchedules: state.schedules.size };
}

export function ensureRealtimePushSchedulerStarted(): void {
  const state = getState();
  loadFromDisk(state);
  if (state.timer) return;

  // Run an initial sync/tick shortly after startup so cold starts immediately load Firestore schedules
  setTimeout(() => {
    void runRealtimePushTick({ forceSync: true });
  }, 3000);

  state.timer = setInterval(() => {
    void runRealtimePushTick();
  }, TICK_INTERVAL_MS);

  if (typeof state.timer.unref === 'function') {
    state.timer.unref();
  }
}

export async function upsertUserPushSchedule(
  scheduleId: string,
  input: {
    authUid?: string | null;
    subscription?: ValidPushSubscription | null;
    azan?: ScheduledAzanConfig;
    reminders?: ScheduledReminderConfig[];
    replaceReminders?: boolean;
  }
): Promise<{
  deviceCount: number;
  activeReminderCount: number;
  azanEnabled: boolean;
  persistedToFirestore: boolean;
}> {
  const state = getState();
  loadFromDisk(state);
  ensureRealtimePushSchedulerStarted();

  let existing = state.schedules.get(scheduleId);
  if (!existing && !state.firestoreUnavailable) {
    try {
      const db = getAdminFirestore();
      const snap = await db.collection(PUSH_SCHEDULES_COLLECTION).doc(scheduleId).get();
      if (snap.exists) {
        existing = normalizeRecord(scheduleId, snap.data() as Record<string, unknown>) || undefined;
      }
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        state.firestoreUnavailable = true;
      }
    }
  }

  if (!existing) {
    existing = {
      uid: scheduleId,
      authUid: input.authUid ?? null,
      devices: [],
      reminders: {},
      updatedAt: Date.now(),
    };
  }

  if (input.authUid) {
    existing.authUid = input.authUid;
  }

  if (input.subscription) {
    const filtered = existing.devices.filter(
      (d) => d.endpoint !== input.subscription!.endpoint
    );
    filtered.push(input.subscription);
    existing.devices = filtered.slice(-MAX_DEVICES_PER_USER);

    // If a signed-in user registers a device endpoint, clean up any prior guest schedule for this same endpoint
    // so the device never receives duplicate notifications.
    if (input.authUid) {
      const guestId = computeGuestScheduleId(input.subscription.endpoint);
      if (guestId !== scheduleId) {
        state.schedules.delete(guestId);
        if (!state.firestoreUnavailable) {
          try {
            const db = getAdminFirestore();
            await db.collection(PUSH_SCHEDULES_COLLECTION).doc(guestId).delete();
          } catch (err) {
            if (isFirestorePermissionError(err)) {
              state.firestoreUnavailable = true;
            }
          }
        }
      }
    }
  }

  if (input.azan) {
    existing.azan = {
      ...input.azan,
      lastSentPrayerKey: existing.azan?.lastSentPrayerKey,
    };
  }

  if (Array.isArray(input.reminders)) {
    const nextReminders: Record<string, ScheduledReminderConfig> = input.replaceReminders
      ? {}
      : { ...existing.reminders };

    for (const item of input.reminders.slice(0, 20)) {
      const topic = sanitizeTopic(item.topic);
      if (topic === 'azan') continue;
      if (!item.enabled) {
        delete nextReminders[topic];
      } else {
        const prevSent = existing.reminders[topic]?.lastSentKey;
        nextReminders[topic] = {
          topic,
          enabled: true,
          time: item.time,
          timezone: item.timezone,
          language: item.language === 'en' ? 'en' : 'de',
          lastSentKey: prevSent,
        };
      }
    }
    existing.reminders = nextReminders;
  }

  existing.updatedAt = Date.now();
  state.schedules.set(scheduleId, existing);
  saveToDisk(state);

  const persistedToFirestore = await persistScheduleToFirestore(scheduleId, existing);

  // Trigger an immediate non-blocking check in case a reminder/prayer is due right now
  void runRealtimePushTick();

  return {
    deviceCount: existing.devices.length,
    activeReminderCount: Object.values(existing.reminders).filter((r) => r.enabled).length,
    azanEnabled: Boolean(existing.azan?.enabled),
    persistedToFirestore,
  };
}

export async function getUserPushScheduleStatus(scheduleId: string): Promise<{
  registered: boolean;
  deviceCount: number;
  azanEnabled: boolean;
  activeReminderCount: number;
}> {
  const state = getState();
  loadFromDisk(state);
  ensureRealtimePushSchedulerStarted();

  let rec = state.schedules.get(scheduleId);
  if (!rec && !state.firestoreUnavailable) {
    try {
      const db = getAdminFirestore();
      const snap = await db.collection(PUSH_SCHEDULES_COLLECTION).doc(scheduleId).get();
      if (snap.exists) {
        rec = normalizeRecord(scheduleId, snap.data() as Record<string, unknown>) || undefined;
        if (rec) {
          state.schedules.set(scheduleId, rec);
        }
      }
    } catch (err) {
      if (isFirestorePermissionError(err)) {
        state.firestoreUnavailable = true;
      }
    }
  }

  if (!rec) {
    return { registered: false, deviceCount: 0, azanEnabled: false, activeReminderCount: 0 };
  }
  return {
    registered: rec.devices.length > 0,
    deviceCount: rec.devices.length,
    azanEnabled: Boolean(rec.azan?.enabled),
    activeReminderCount: Object.values(rec.reminders).filter((r) => r.enabled).length,
  };
}

export async function getStoredPushSubscriptions(scheduleId: string): Promise<ValidPushSubscription[]> {
  const state = getState();
  loadFromDisk(state);

  const inMem = state.schedules.get(scheduleId);
  if (inMem && inMem.devices.length > 0) {
    return inMem.devices;
  }

  if (state.firestoreUnavailable) {
    return [];
  }

  try {
    const db = getAdminFirestore();
    const snap = await db.collection(PUSH_SCHEDULES_COLLECTION).doc(scheduleId).get();
    if (snap.exists) {
      const normalized = normalizeRecord(scheduleId, snap.data() as Record<string, unknown>);
      if (normalized) {
        state.schedules.set(scheduleId, normalized);
        return normalized.devices;
      }
    }
  } catch (err) {
    if (isFirestorePermissionError(err)) {
      state.firestoreUnavailable = true;
    }
  }
  return [];
}
