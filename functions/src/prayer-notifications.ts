import * as functions from 'firebase-functions';
import * as webpush from 'web-push';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp, type DocumentReference } from 'firebase-admin/firestore';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

const MUEZZIN_NAMES: Record<string, string> = {
  alafasy: 'Mishary Rashid Alafasy',
  alafasy_dubai: 'Mishary Alafasy (Dubai TV)',
  mustafa_ozcan: 'Hafiz Mustafa Özcan',
  mansour_alzahrani: 'Mansour Al-Zahrani',
  alafasy_classic: 'Mishary Alafasy',
  makkah: 'Mansour Al-Zahrani',
  hussary: 'Hafiz Mustafa Özcan',
};

const DEFAULT_LOCATION = {
  latitude: 51.2277,
  longitude: 6.7735,
  timezone: 'Europe/Berlin',
  method: 4,
};

interface ReminderMeta {
  defaultTime: string;
  url: string;
  weekdays?: number[]; // 0=Sun .. 6=Sat
  de: { title: string; body: string };
  en: { title: string; body: string };
}

const REMINDER_DEFINITIONS: Record<string, ReminderMeta> = {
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
    weekdays: [0, 3], // Sunday evening for Monday fast, Wednesday evening for Thursday fast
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
    weekdays: [5], // Friday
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
    weekdays: [5], // Friday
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

const getVapidKeys = async () => {
  const envPublic =
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() ||
    process.env.VAPID_PUBLIC_KEY?.trim();
  const envPrivate = process.env.VAPID_PRIVATE_KEY?.trim();
  if (envPublic && envPrivate) {
    return { publicKey: envPublic, privateKey: envPrivate };
  }

  const docRef = db.collection('config').doc('apiKeys');
  const doc = await docRef.get();
  if (!doc.exists || !doc.data()?.vapidPublicKey || !doc.data()?.vapidPrivateKey) {
    throw new Error('VAPID keys not found in env or Firestore config/apiKeys');
  }
  return {
    publicKey: String(doc.data()!.vapidPublicKey).trim(),
    privateKey: String(doc.data()!.vapidPrivateKey).trim(),
  };
};

const getLocalTimeInfo = (date: Date, timezone?: string) => {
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
    const weekday = WEEKDAY_MAP[weekdayStr] ?? date.getUTCDay();
    return {
      minutes: hour * 60 + minute,
      aladhanDate: `${day}-${month}-${year}`,
      dateKey: `${year}-${month}-${day}`,
      weekday,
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
};

const parseHHMMToMinutes = (rawTime: unknown): number => {
  if (typeof rawTime !== 'string') return -1;
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return -1;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return -1;
  return h * 60 + m;
};

interface PushTarget {
  subscription: webpush.PushSubscription;
  ref: DocumentReference;
  isDeviceDoc: boolean;
}

function toWebPushSubscription(raw: Record<string, unknown> | undefined): webpush.PushSubscription | null {
  if (!raw) return null;
  const endpoint = typeof raw.endpoint === 'string' ? raw.endpoint.trim() : '';
  const keys = raw.keys as Record<string, unknown> | undefined;
  const p256dh = typeof keys?.p256dh === 'string' ? keys.p256dh.trim() : '';
  const auth = typeof keys?.auth === 'string' ? keys.auth.trim() : '';
  if (!endpoint.startsWith('https://') || !p256dh || !auth) {
    return null;
  }
  return {
    endpoint,
    keys: { p256dh, auth },
  };
}

async function getUserPushTargets(
  userId: string,
  fallbackDoc?: { ref: DocumentReference; data: Record<string, unknown> }
): Promise<PushTarget[]> {
  const seenEndpoints = new Set<string>();
  const targets: PushTarget[] = [];

  const devicesSnap = await db
    .collection('users')
    .doc(userId)
    .collection('pushDevices')
    .get();

  for (const deviceDoc of devicesSnap.docs) {
    const sub = toWebPushSubscription(deviceDoc.data() as Record<string, unknown>);
    if (sub && !seenEndpoints.has(sub.endpoint)) {
      seenEndpoints.add(sub.endpoint);
      targets.push({ subscription: sub, ref: deviceDoc.ref, isDeviceDoc: true });
    }
  }

  if (fallbackDoc) {
    const fallbackSub = toWebPushSubscription(fallbackDoc.data);
    if (fallbackSub && !seenEndpoints.has(fallbackSub.endpoint)) {
      seenEndpoints.add(fallbackSub.endpoint);
      targets.push({ subscription: fallbackSub, ref: fallbackDoc.ref, isDeviceDoc: false });
    }
  }

  return targets;
}

async function deliverToUserDevices(
  userId: string,
  payloadStr: string,
  ttlSeconds: number,
  fallbackDoc?: { ref: DocumentReference; data: Record<string, unknown> }
): Promise<number> {
  const targets = await getUserPushTargets(userId, fallbackDoc);
  if (targets.length === 0) return 0;

  let delivered = 0;
  await Promise.all(
    targets.map(async (target) => {
      try {
        await webpush.sendNotification(target.subscription, payloadStr, {
          TTL: ttlSeconds,
          urgency: 'high',
        });
        delivered += 1;
      } catch (err: unknown) {
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : undefined;
        if (statusCode === 410 || statusCode === 404) {
          console.log(`Expired push endpoint removed for user ${userId} (${target.ref.path}).`);
          if (target.isDeviceDoc) {
            await target.ref.delete().catch(() => {});
          } else {
            // For legacy topic docs, clear only endpoint/keys instead of deleting the user's reminder preference
            await target.ref
              .set({ endpoint: '', keys: null }, { merge: true })
              .catch(() => {});
          }
        } else {
          console.error(`Push delivery error for user ${userId}:`, err);
        }
      }
    })
  );

  return delivered;
}

/**
 * Scheduled function running every 1 minute to deliver Web Push Azan alerts
 * across all registered user devices — even when the app is closed.
 */
export const checkPrayerTimes = functions
  .region('us-central1')
  .pubsub.schedule('every 1 minutes')
  .onRun(async () => {
    let vapidKeys;
    try {
      vapidKeys = await getVapidKeys();
    } catch (err) {
      console.warn('Skipping checkPrayerTimes — VAPID keys not configured yet:', err);
      return null;
    }

    webpush.setVapidDetails(
      'mailto:contact@nejatpro.com',
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );

    const now = new Date();
    const timingsCache = new Map<string, Record<string, string> | null>();

    const getTimingsForLocation = async (
      aladhanDate: string,
      latitude: number,
      longitude: number,
      method: number
    ) => {
      const cacheKey = `${aladhanDate}|${latitude.toFixed(2)}|${longitude.toFixed(2)}|${method}`;
      if (timingsCache.has(cacheKey)) {
        return timingsCache.get(cacheKey) || null;
      }
      try {
        const response = await fetch(
          `https://api.aladhan.com/v1/timings/${aladhanDate}?latitude=${latitude}&longitude=${longitude}&method=${method}`
        );
        const data = await response.json();
        const timings = data?.code === 200 ? (data.data?.timings as Record<string, string>) : null;
        timingsCache.set(cacheKey, timings);
        return timings;
      } catch {
        timingsCache.set(cacheKey, null);
        return null;
      }
    };

    // 1. Process top-level pushSchedules collection (supports both signed-in and guest PWA devices, no collectionGroup index required)
    const handledAuthUids = new Set<string>();
    try {
      const schedulesSnap = await db.collection('pushSchedules').get();
      await Promise.all(
        schedulesSnap.docs.map(async (scheduleDoc) => {
          const data = scheduleDoc.data() as Record<string, unknown>;
          const azan = data.azan as Record<string, unknown> | undefined;
          const authUid = typeof data.authUid === 'string' && data.authUid ? data.authUid : null;
          if (!azan || azan.enabled !== true) return;

          const rawDevices = Array.isArray(data.devices) ? data.devices : [];
          const validSubs = rawDevices
            .map((d) => toWebPushSubscription(d as Record<string, unknown>))
            .filter((d): d is webpush.PushSubscription => Boolean(d));
          if (validSubs.length === 0) return;

          if (authUid) handledAuthUids.add(authUid);

          const enabledPrayers = (azan.enabledPrayers as Record<string, boolean>) || {
            Fajr: true,
            Dhuhr: true,
            Asr: true,
            Maghrib: true,
            Isha: true,
          };
          const rawMuezzinId = typeof azan.muezzin === 'string' ? azan.muezzin : 'alafasy';
          const muezzinId = MUEZZIN_NAMES[rawMuezzinId] ? rawMuezzinId : 'alafasy';
          const muezzinName = MUEZZIN_NAMES[muezzinId] || 'Mishary Rashid Alafasy';
          const soundEnabled = azan.soundEnabled !== false;
          const language = azan.language === 'en' ? 'en' : 'de';
          const offsetMinutes =
            typeof azan.notifyMinutesBefore === 'number'
              ? Math.max(0, Math.min(60, azan.notifyMinutesBefore))
              : 0;
          const lastSentKey =
            typeof azan.lastSentPrayerKey === 'string' ? azan.lastSentPrayerKey : '';

          const loc = (azan.location as Record<string, unknown>) || DEFAULT_LOCATION;
          const latitude =
            typeof loc.latitude === 'number' ? loc.latitude : DEFAULT_LOCATION.latitude;
          const longitude =
            typeof loc.longitude === 'number' ? loc.longitude : DEFAULT_LOCATION.longitude;
          const timezone =
            typeof loc.timezone === 'string' && loc.timezone
              ? loc.timezone
              : DEFAULT_LOCATION.timezone;
          const calcMethod =
            typeof loc.method === 'number' ? loc.method : DEFAULT_LOCATION.method;

          const localInfo = getLocalTimeInfo(now, timezone);
          const timings = await getTimingsForLocation(
            localInfo.aladhanDate,
            latitude,
            longitude,
            calcMethod
          );
          if (!timings) return;

          for (const prayer of ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']) {
            if (!enabledPrayers[prayer]) continue;
            const prayerTimeStr = String(timings[prayer] || '').slice(0, 5);
            const prayerMinutes = parseHHMMToMinutes(prayerTimeStr);
            if (prayerMinutes < 0) continue;

            const triggerMinutes = (prayerMinutes - offsetMinutes + 1440) % 1440;
            const diff = (localInfo.minutes - triggerMinutes + 1440) % 1440;
            const sentKey = `${localInfo.dateKey}:${prayer}:${offsetMinutes}`;

            if (diff >= 0 && diff <= 4 && lastSentKey !== sentKey) {
              // Claim atomically in transaction to prevent double-sends with App Hosting scheduler
              const claimed = await db.runTransaction(async (tx) => {
                const fresh = await tx.get(scheduleDoc.ref);
                const freshAzan = (fresh.data()?.azan as Record<string, unknown> | undefined) || {};
                if (freshAzan.lastSentPrayerKey === sentKey) return false;
                tx.set(
                  scheduleDoc.ref,
                  {
                    azan: { ...freshAzan, lastSentPrayerKey: sentKey },
                    updatedAt: Date.now(),
                    updatedAtTs: Timestamp.now(),
                  },
                  { merge: true }
                );
                return true;
              });
              if (!claimed) continue;

              const azanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(
                muezzinId
              )}&prayer=${encodeURIComponent(prayer)}`;
              const title =
                language === 'en'
                  ? offsetMinutes > 0
                    ? `In ${offsetMinutes} min: ${prayer} Prayer (${prayerTimeStr})`
                    : `${prayer} Prayer Time (${prayerTimeStr})`
                  : offsetMinutes > 0
                    ? `In ${offsetMinutes} Min: ${prayer}-Gebet (${prayerTimeStr})`
                    : `${prayer} Gebetszeit (${prayerTimeStr})`;
              const body =
                language === 'en'
                  ? `Hayya 'alas-Salah! Adhan: ${muezzinName}`
                  : `Hayya 'alas-Salah! Azan: ${muezzinName}`;

              const payloadStr = JSON.stringify({
                title,
                body,
                icon: '/icon-192.png',
                badge: '/icon-192.png',
                tag: `nejat-prayer-${localInfo.dateKey}-${prayer}`,
                topic: 'azan',
                muezzin: muezzinId,
                prayer,
                soundEnabled,
                url: azanUrl,
                data: {
                  url: azanUrl,
                  topic: 'azan',
                  muezzin: muezzinId,
                  prayer,
                  soundEnabled,
                },
              });

              await Promise.all(
                validSubs.map(async (sub) => {
                  try {
                    await webpush.sendNotification(sub, payloadStr, {
                      TTL: 3600,
                      urgency: 'high',
                    });
                  } catch {
                    // ignore individual delivery failures here
                  }
                })
              );

              if (authUid) {
                await db
                  .collection('users')
                  .doc(authUid)
                  .collection('settings')
                  .doc('azan')
                  .set({ lastSentPrayerKey: sentKey, updatedAt: Timestamp.now() }, { merge: true })
                  .catch(() => {});
              }
            }
          }
        })
      );
    } catch (err) {
      console.warn('Error processing pushSchedules in checkPrayerTimes:', err);
    }

    // 2. Legacy fallback for users who haven't synced to pushSchedules yet
    let usersSnap;
    try {
      usersSnap = await db
        .collectionGroup('settings')
        .where('notificationsEnabled', '==', true)
        .get();
    } catch (err) {
      console.warn('Skipping legacy collectionGroup(settings) query:', err);
      return null;
    }

    if (usersSnap.empty) {
      return null;
    }

    const promises = usersSnap.docs.map(async (azanSettingsDoc) => {
      if (azanSettingsDoc.id !== 'azan') return;
      const userId = azanSettingsDoc.ref.parent.parent?.id;
      if (!userId || handledAuthUids.has(userId)) return;

      const azanSettings = azanSettingsDoc.data();
      const enabledPrayers = azanSettings.enabledPrayers || {
        Fajr: true,
        Dhuhr: true,
        Asr: true,
        Maghrib: true,
        Isha: true,
      };
      const rawMuezzinId =
        typeof azanSettings.muezzin === 'string' && azanSettings.muezzin
          ? azanSettings.muezzin
          : 'alafasy';
      const muezzinId = MUEZZIN_NAMES[rawMuezzinId] ? rawMuezzinId : 'alafasy';
      const muezzinName = MUEZZIN_NAMES[muezzinId] || 'Mishary Rashid Alafasy';
      const soundEnabled = azanSettings.soundEnabled !== false;
      const language = azanSettings.language === 'en' ? 'en' : 'de';
      const offsetMinutes =
        typeof azanSettings.notifyMinutesBefore === 'number'
          ? Math.max(0, Math.min(60, azanSettings.notifyMinutesBefore))
          : 0;
      const lastSentKey =
        typeof azanSettings.lastSentPrayerKey === 'string'
          ? azanSettings.lastSentPrayerKey
          : '';

      const locationDoc = await db
        .collection('users')
        .doc(userId)
        .collection('settings')
        .doc('location')
        .get();

      const locationData = locationDoc.exists ? locationDoc.data()! : DEFAULT_LOCATION;
      const latitude =
        typeof locationData.latitude === 'number'
          ? locationData.latitude
          : DEFAULT_LOCATION.latitude;
      const longitude =
        typeof locationData.longitude === 'number'
          ? locationData.longitude
          : DEFAULT_LOCATION.longitude;
      const timezone =
        typeof locationData.timezone === 'string' && locationData.timezone
          ? locationData.timezone
          : DEFAULT_LOCATION.timezone;
      const calcMethod =
        typeof locationData.method === 'number' ? locationData.method : DEFAULT_LOCATION.method;

      const localInfo = getLocalTimeInfo(now, timezone);

      try {
        const timings = await getTimingsForLocation(
          localInfo.aladhanDate,
          latitude,
          longitude,
          calcMethod
        );
        if (!timings) return;

        const relevantPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

        for (const prayer of relevantPrayers) {
          if (!enabledPrayers[prayer]) continue;
          const prayerTimeStr = String(timings[prayer] || '').slice(0, 5);
          const prayerMinutes = parseHHMMToMinutes(prayerTimeStr);
          if (prayerMinutes < 0) continue;

          const triggerMinutes = (prayerMinutes - offsetMinutes + 1440) % 1440;
          const diff = (localInfo.minutes - triggerMinutes + 1440) % 1440;
          const sentKey = `${localInfo.dateKey}:${prayer}:${offsetMinutes}`;

          if (diff >= 0 && diff <= 4 && lastSentKey !== sentKey) {
            const legacySubSnap = await db
              .collection('users')
              .doc(userId)
              .collection('subscriptionsByTopic')
              .doc('azan')
              .get();

            const azanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(
              muezzinId
            )}&prayer=${encodeURIComponent(prayer)}`;

            const title =
              language === 'en'
                ? offsetMinutes > 0
                  ? `In ${offsetMinutes} min: ${prayer} Prayer (${prayerTimeStr})`
                  : `${prayer} Prayer Time (${prayerTimeStr})`
                : offsetMinutes > 0
                  ? `In ${offsetMinutes} Min: ${prayer}-Gebet (${prayerTimeStr})`
                  : `${prayer} Gebetszeit (${prayerTimeStr})`;

            const body =
              language === 'en'
                ? `Hayya 'alas-Salah! Adhan: ${muezzinName}`
                : `Hayya 'alas-Salah! Azan: ${muezzinName}`;

            const payload = JSON.stringify({
              title,
              body,
              icon: '/icon-192.png',
              badge: '/icon-192.png',
              tag: `nejat-prayer-${localInfo.dateKey}-${prayer}`,
              topic: 'azan',
              muezzin: muezzinId,
              prayer,
              soundEnabled,
              url: azanUrl,
              data: {
                url: azanUrl,
                topic: 'azan',
                muezzin: muezzinId,
                prayer,
                soundEnabled,
              },
            });

            const delivered = await deliverToUserDevices(
              userId,
              payload,
              3600,
              legacySubSnap.exists
                ? {
                    ref: legacySubSnap.ref,
                    data: legacySubSnap.data() as Record<string, unknown>,
                  }
                : undefined
            );

            if (delivered > 0) {
              await azanSettingsDoc.ref.set(
                { lastSentPrayerKey: sentKey, updatedAt: Timestamp.now() },
                { merge: true }
              );
            }
          }
        }
      } catch (error) {
        console.error(`Error processing prayer notifications for user ${userId}:`, error);
      }
    });

    await Promise.all(promises);
    return null;
  });

async function getLatestDailySnippet(
  collectionKey: 'verses' | 'hadiths',
  language: 'de' | 'en'
): Promise<string | null> {
  try {
    const snap = await db
      .collection('dailyContent')
      .doc(collectionKey)
      .collection('items')
      .orderBy('publishDate', 'desc')
      .limit(1)
      .get();
    if (snap.empty) return null;
    const data = snap.docs[0].data();
    const text =
      language === 'en'
        ? data.text_en || data.text_de || ''
        : data.text_de || data.text_en || '';
    if (typeof text === 'string' && text.trim()) {
      return text.trim().slice(0, 180);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Scheduled function running every 1 minute to deliver all 8 Islamic Reminder topics
 * according to each user's configured time, timezone, weekday rules, and language.
 */
export const checkScheduledReminders = functions
  .region('us-central1')
  .pubsub.schedule('every 1 minutes')
  .onRun(async () => {
    let subsSnap;
    try {
      subsSnap = await db
        .collectionGroup('subscriptionsByTopic')
        .where('enabled', '==', true)
        .get();
    } catch (err) {
      console.warn('Skipping checkScheduledReminders collectionGroup query:', err);
      return null;
    }

    if (subsSnap.empty) {
      return null;
    }

    let vapidKeys;
    try {
      vapidKeys = await getVapidKeys();
    } catch (err) {
      console.warn('Skipping checkScheduledReminders — VAPID keys not configured yet:', err);
      return null;
    }

    webpush.setVapidDetails(
      'mailto:contact@nejatpro.com',
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );

    const now = new Date();
    const snippetCache = new Map<string, string | null>();
    const fetchSnippetCached = async (
      col: 'verses' | 'hadiths',
      lang: 'de' | 'en'
    ): Promise<string | null> => {
      const key = `${col}:${lang}`;
      if (snippetCache.has(key)) return snippetCache.get(key) || null;
      const val = await getLatestDailySnippet(col, lang);
      snippetCache.set(key, val);
      return val;
    };

    const promises = subsSnap.docs.map(async (topicDoc) => {
      const topic = topicDoc.id;
      if (topic === 'azan') return;

      const meta = REMINDER_DEFINITIONS[topic];
      if (!meta) return;

      const userId = topicDoc.ref.parent.parent?.id;
      if (!userId) return;

      const data = topicDoc.data();
      const timezone =
        typeof data.timezone === 'string' && data.timezone
          ? data.timezone
          : DEFAULT_LOCATION.timezone;
      const language: 'de' | 'en' = data.language === 'en' ? 'en' : 'de';
      const targetTime =
        typeof data.time === 'string' && /^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(data.time)
          ? data.time
          : meta.defaultTime;

      const targetMinutes = parseHHMMToMinutes(targetTime);
      if (targetMinutes < 0) return;

      const localInfo = getLocalTimeInfo(now, timezone);

      if (meta.weekdays && !meta.weekdays.includes(localInfo.weekday)) {
        return;
      }

      const diff = (localInfo.minutes - targetMinutes + 1440) % 1440;
      const sentKey = `${localInfo.dateKey}:${topic}:${targetTime}`;
      const lastSentKey = typeof data.lastSentKey === 'string' ? data.lastSentKey : '';

      if (diff >= 0 && diff <= 4 && lastSentKey !== sentKey) {
        const localized = meta[language];
        let body = localized.body;

        if (topic === 'verse_of_day') {
          const snippet = await fetchSnippetCached('verses', language);
          if (snippet) body = snippet;
        } else if (topic === 'hadith_of_day') {
          const snippet = await fetchSnippetCached('hadiths', language);
          if (snippet) body = snippet;
        }

        const payload = JSON.stringify({
          title: localized.title,
          body,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          tag: `nejat-reminder-${localInfo.dateKey}-${topic}`,
          topic,
          soundEnabled: false,
          url: meta.url,
          data: {
            url: meta.url,
            topic,
            soundEnabled: false,
          },
        });

        const delivered = await deliverToUserDevices(userId, payload, 7200, {
          ref: topicDoc.ref,
          data: data as Record<string, unknown>,
        });

        if (delivered > 0) {
          await topicDoc.ref.set(
            { lastSentKey: sentKey, updatedAt: Timestamp.now() },
            { merge: true }
          );
        }
      }
    });

    await Promise.all(promises);
    return null;
  });
