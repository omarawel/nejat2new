"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkPrayerTimes = void 0;
const functions = __importStar(require("firebase-functions"));
const webpush = __importStar(require("web-push"));
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const db = (0, firestore_1.getFirestore)();
const MUEZZIN_NAMES = {
    alafasy: 'Mishary Rashid Alafasy',
    alafasy_dubai: 'Mishary Alafasy (Dubai TV)',
    mustafa_ozcan: 'Hafiz Mustafa Özcan',
    mansour_alzahrani: 'Mansour Al-Zahrani',
    alafasy_classic: 'Mishary Alafasy',
    makkah: 'Mansour Al-Zahrani',
    hussary: 'Hafiz Mustafa Özcan',
};
const getVapidKeys = async () => {
    var _a, _b;
    const docRef = db.collection('config').doc('apiKeys');
    const doc = await docRef.get();
    if (!doc.exists || !((_a = doc.data()) === null || _a === void 0 ? void 0 : _a.vapidPublicKey) || !((_b = doc.data()) === null || _b === void 0 ? void 0 : _b.vapidPrivateKey)) {
        throw new Error('VAPID keys not found in Firestore config/apiKeys');
    }
    return {
        publicKey: doc.data().vapidPublicKey,
        privateKey: doc.data().vapidPrivateKey,
    };
};
const getLocalMinutesForTimezone = (date, timezone) => {
    var _a, _b, _c, _d;
    try {
        const formatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: timezone || 'Europe/Berlin',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
        const parts = formatter.formatToParts(date);
        const hour = Number((_b = (_a = parts.find((p) => p.type === 'hour')) === null || _a === void 0 ? void 0 : _a.value) !== null && _b !== void 0 ? _b : '0');
        const minute = Number((_d = (_c = parts.find((p) => p.type === 'minute')) === null || _c === void 0 ? void 0 : _c.value) !== null && _d !== void 0 ? _d : '0');
        return hour * 60 + minute;
    }
    catch (_e) {
        return date.getUTCHours() * 60 + date.getUTCMinutes();
    }
};
const parsePrayerMinutes = (rawTime) => {
    if (typeof rawTime !== 'string')
        return -1;
    const match = rawTime.match(/(\d{1,2}):(\d{2})/);
    if (!match)
        return -1;
    return Number(match[1]) * 60 + Number(match[2]);
};
/**
 * Scheduled function to check prayer times for all users every 5 minutes
 * and deliver Web Push Azan alerts with the user's selected Muezzin.
 */
exports.checkPrayerTimes = functions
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
    webpush.setVapidDetails('mailto:contact@nejatpro.com', vapidKeys.publicKey, vapidKeys.privateKey);
    const now = new Date();
    const promises = usersSnap.docs.map(async (azanSettingsDoc) => {
        var _a;
        const userId = (_a = azanSettingsDoc.ref.parent.parent) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId)
            return;
        const azanSettings = azanSettingsDoc.data();
        const enabledPrayers = azanSettings.enabledPrayers || {
            Fajr: true,
            Dhuhr: true,
            Asr: true,
            Maghrib: true,
            Isha: true,
        };
        const rawMuezzinId = typeof azanSettings.muezzin === 'string' && azanSettings.muezzin
            ? azanSettings.muezzin
            : 'alafasy';
        const muezzinId = MUEZZIN_NAMES[rawMuezzinId] ? rawMuezzinId : 'alafasy';
        const muezzinName = MUEZZIN_NAMES[muezzinId] || 'Mishary Rashid Alafasy';
        const soundEnabled = azanSettings.soundEnabled !== false;
        const offsetMinutes = typeof azanSettings.notifyMinutesBefore === 'number'
            ? Math.max(0, Math.min(60, azanSettings.notifyMinutesBefore))
            : 0;
        const locationDoc = await db
            .collection('users')
            .doc(userId)
            .collection('settings')
            .doc('location')
            .get();
        if (!locationDoc.exists)
            return;
        const locationData = locationDoc.data();
        const { latitude, longitude, timezone, method } = locationData;
        const nowMinutes = getLocalMinutesForTimezone(now, timezone);
        try {
            const calcMethod = typeof method === 'number' ? method : 4;
            const response = await fetch(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=${calcMethod}`);
            const data = await response.json();
            if (data.code === 200) {
                const timings = data.data.timings;
                const relevantPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
                for (const prayer of relevantPrayers) {
                    if (!enabledPrayers[prayer])
                        continue;
                    const prayerTimeStr = String(timings[prayer] || '').slice(0, 5);
                    const prayerMinutes = parsePrayerMinutes(prayerTimeStr);
                    if (prayerMinutes < 0)
                        continue;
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
                            const azanUrl = `/azan?playAzan=1&muezzin=${encodeURIComponent(muezzinId)}&prayer=${encodeURIComponent(prayer)}`;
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
                                .sendNotification(subscription, payload)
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
        }
        catch (error) {
            console.error(`Error processing user ${userId}:`, error);
        }
    });
    await Promise.all(promises);
    return null;
});
//# sourceMappingURL=prayer-notifications.js.map