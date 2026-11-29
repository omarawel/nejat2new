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
const getVapidKeys = async () => {
    var _a, _b;
    const docRef = db.collection('config').doc('apiKeys');
    const doc = await docRef.get();
    if (!doc.exists || !((_a = doc.data()) === null || _a === void 0 ? void 0 : _a.vapidPublicKey) || !((_b = doc.data()) === null || _b === void 0 ? void 0 : _b.vapidPrivateKey)) {
        throw new Error('VAPID keys not found in Firestore config/apiKeys');
    }
    return {
        publicKey: doc.data().vapidPublicKey,
        privateKey: doc.data().vapidPrivateKey
    };
};
/**
 * Scheduled function to check prayer times for all users every 5 minutes.
 */
exports.checkPrayerTimes = functions.region('us-central1').pubsub.schedule('every 5 minutes').onRun(async (context) => {
    console.log('Checking prayer times for users...');
    // 1. Fetch users who have azan notifications enabled
    const usersSnap = await db.collectionGroup('settings')
        .where('notificationsEnabled', '==', true)
        .get();
    if (usersSnap.empty) {
        console.log('No users with azan notifications enabled.');
        return null;
    }
    const vapidKeys = await getVapidKeys();
    webpush.setVapidDetails('mailto:contact@nejatpro.com', vapidKeys.publicKey, vapidKeys.privateKey);
    const now = new Date();
    const currentHourMin = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const promises = usersSnap.docs.map(async (azanSettingsDoc) => {
        var _a;
        const userId = (_a = azanSettingsDoc.ref.parent.parent) === null || _a === void 0 ? void 0 : _a.id;
        if (!userId)
            return;
        const azanSettings = azanSettingsDoc.data();
        const enabledPrayers = azanSettings.enabledPrayers || {
            Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true
        };
        // Get user's location
        const locationDoc = await db.collection('users').doc(userId).collection('settings').doc('location').get();
        if (!locationDoc.exists)
            return;
        const { latitude, longitude } = locationDoc.data();
        try {
            // Fetch prayer times for the user's location
            const response = await fetch(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=4`);
            const data = await response.json();
            if (data.code === 200) {
                const timings = data.data.timings;
                const relevantPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
                for (const prayer of relevantPrayers) {
                    const prayerTime = timings[prayer]; // e.g. "12:34"
                    // If current time matches prayer time AND the prayer is enabled by user
                    if (prayerTime === currentHourMin && enabledPrayers[prayer]) {
                        // Get push subscriptions for this user on topic 'azan'
                        const subsSnap = await db.collection('users').doc(userId).collection('subscriptionsByTopic').doc('azan').get();
                        if (subsSnap.exists) {
                            const subscription = subsSnap.data();
                            const payload = JSON.stringify({
                                title: `${prayer} Gebetszeit`,
                                body: `Es ist Zeit für das ${prayer}-Gebet. Hayya 'alas-Salah!`,
                                icon: '/icons/icon-192x192.png',
                                data: { url: '/azan' }
                            });
                            await webpush.sendNotification(subscription, payload)
                                .catch(err => {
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