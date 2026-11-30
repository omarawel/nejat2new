import * as functions from 'firebase-functions';
import * as webpush from 'web-push';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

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
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const hour = Number(get('hour')) % 24;
    const minute = Number(get('minute'));
    const day = get('day');
    const month = get('month');
    const year = get('year');
    return {
      minutes: hour * 60 + minute,
      aladhanDate: `${day}-${month}-${year}`,
      dateKey: `${year}-${month}-${day}`,
    };
  } catch {
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, '0');
    const d = String(date.getUTCDate()).padStart(2, '0');
    return {
      minutes: date.getUTCHours() * 60 + date.getUTCMinutes(),
      aladhanDate: `${d}-${m}-${y}`,
      dateKey: `${y}-${m}-${d}`,
    };
  }
};

const parsePrayerMinutes = (rawTime: unknown): number => {
  if (typeof rawTime !== 'string') return -1;
  const match = rawTime.match(/(\d{1,2}):(\d{2})/);
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
};

/**
 * Scheduled function to check prayer times for all users every 5 minutes
 * and deliver Web Push Azan alerts with the user's selected Muezzin.
 */
export const checkPrayerTimes = functions
  .region('us-central1')
  .pubsub.schedule('every 5 minutes')
  .onRun(async () => {
    console.log('Checking prayer times for users...');

    const usersSnap = await db
      .collectionGroup('settings')
      .where('notificationsEnabled', '==', true)
      .get();

    if (usersSnap.empty) {
      console.log('No users with azan notifications enabled.');
      return null;
    }

    const vapidKeys = await getVapidKeys();
    webpush.setVapidDetails(
      'mailto:contact@nejatpro.com',
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );

    const now = new Date();

    const promises = usersSnap.docs.map(async (azanSettingsDoc) => {
      const userId = azanSettingsDoc.ref.parent.parent?.id;
      if (!userId) return;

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
        const response = await fetch(
          `https://api.aladhan.com/v1/timings/${localInfo.aladhanDate}?latitude=${latitude}&longitude=${longitude}&method=${calcMethod}`
        );
        const data = await response.json();

        if (data.code === 200) {
          const timings = data.data.timings;
          const relevantPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

          for (const prayer of relevantPrayers) {
            if (!enabledPrayers[prayer]) continue;
            const prayerTimeStr = String(timings[prayer] || '').slice(0, 5);
            const prayerMinutes = parsePrayerMinutes(prayerTimeStr);
            if (prayerMinutes < 0) continue;

            const triggerMinutes = (prayerMinutes - offsetMinutes + 1440) % 1440;
            const diff = (localInfo.minutes - triggerMinutes + 1440) % 1440;
            const sentKey = `${localInfo.dateKey}:${prayer}:${offsetMinutes}`;

            // Match inside the 5-minute scheduled cron window [0, 4] and deduplicate
            if (diff >= 0 && diff <= 4 && lastSentKey !== sentKey) {
              const subsSnap = await db
                .collection('users')
                .doc(userId)
                .collection('subscriptionsByTopic')
                .doc('azan')
                .get();

              if (subsSnap.exists) {
                const subscription = subsSnap.data();
                const azanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(
                  muezzinId
                )}&prayer=${encodeURIComponent(prayer)}`;

                const payload = JSON.stringify({
                  title: `${prayer} Gebetszeit (${prayerTimeStr})`,
                  body: `Hayya 'alas-Salah! Azan: ${muezzinName}`,
                  icon: '/icon-192.png',
                  badge: '/icon-192.png',
                  tag: `nejat-prayer-${localInfo.dateKey}-${prayer}`,
                  muezzin: muezzinId,
                  prayer,
                  soundEnabled,
                  url: azanUrl,
                  data: {
                    url: azanUrl,
                    muezzin: muezzinId,
                    prayer,
                    soundEnabled,
                  },
                });

                await webpush
                  .sendNotification(
                    subscription as unknown as webpush.PushSubscription,
                    payload,
                    { TTL: 300, urgency: 'high' }
                  )
                  .then(() =>
                    azanSettingsDoc.ref.set({ lastSentPrayerKey: sentKey }, { merge: true })
                  )
                  .catch((err) => {
                    if (err.statusCode === 410 || err.statusCode === 404) {
                      console.log(`Subscription for user ${userId} expired.`);
                      return subsSnap.ref.delete();
                    }
                    return null;
                  });
              }
            }
          }
        }
      } catch (error) {
        console.error(`Error processing user ${userId}:`, error);
      }
    });

    await Promise.all(promises);
    return null;
  });
