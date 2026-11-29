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

const getVapidKeys = async () => {
  const docRef = db.collection('config').doc('apiKeys');
  const doc = await docRef.get();
  if (!doc.exists || !doc.data()?.vapidPublicKey || !doc.data()?.vapidPrivateKey) {
    throw new Error('VAPID keys not found in Firestore config/apiKeys');
  }
  return {
    publicKey: doc.data()!.vapidPublicKey,
    privateKey: doc.data()!.vapidPrivateKey,
  };
};

const getLocalMinutesForTimezone = (date: Date, timezone?: string): number => {
  try {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: timezone || 'Europe/Berlin',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const parts = formatter.formatToParts(date);
    const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    return hour * 60 + minute;
  } catch {
    return date.getUTCHours() * 60 + date.getUTCMinutes();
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

      const locationDoc = await db
        .collection('users')
        .doc(userId)
        .collection('settings')
        .doc('location')
        .get();
      if (!locationDoc.exists) return;

      const locationData = locationDoc.data()!;
      const { latitude, longitude, timezone, method } = locationData;
      const nowMinutes = getLocalMinutesForTimezone(now, timezone);

      try {
        const calcMethod = typeof method === 'number' ? method : 4;
        const response = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=${calcMethod}`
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

            const triggerMinutes = prayerMinutes - offsetMinutes;
            // Match inside the 5-minute scheduled cron window [triggerMinutes, triggerMinutes + 4]
            if (nowMinutes >= triggerMinutes && nowMinutes <= triggerMinutes + 4) {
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
                  icon: '/logo.svg',
                  badge: '/logo.svg',
                  tag: `nejat-prayer-${prayer}`,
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
                  .sendNotification(subscription as unknown as webpush.PushSubscription, payload)
                  .catch((err) => {
                    if (err.statusCode === 410) {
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
