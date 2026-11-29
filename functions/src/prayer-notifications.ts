
import * as functions from 'firebase-functions';
import * as webpush from 'web-push';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

const getVapidKeys = async () => {
    const docRef = db.collection('config').doc('apiKeys');
    const doc = await docRef.get();
    if (!doc.exists || !doc.data()?.vapidPublicKey || !doc.data()?.vapidPrivateKey) {
        throw new Error('VAPID keys not found in Firestore config/apiKeys');
    }
    return {
        publicKey: doc.data()!.vapidPublicKey,
        privateKey: doc.data()!.vapidPrivateKey
    };
};

/**
 * Scheduled function to check prayer times for all users every 5 minutes.
 */
export const checkPrayerTimes = functions.region('us-central1').pubsub.schedule('every 5 minutes').onRun(async (context) => {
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
    webpush.setVapidDetails(
        'mailto:contact@nejatpro.com',
        vapidKeys.publicKey,
        vapidKeys.privateKey
    );

    const now = new Date();
    const currentHourMin = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const promises = usersSnap.docs.map(async (azanSettingsDoc) => {
        const userId = azanSettingsDoc.ref.parent.parent?.id;
        if (!userId) return;

        const azanSettings = azanSettingsDoc.data();
        const enabledPrayers = azanSettings.enabledPrayers || {
            Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true
        };

        // Get user's location
        const locationDoc = await db.collection('users').doc(userId).collection('settings').doc('location').get();
        if (!locationDoc.exists) return;

        const { latitude, longitude } = locationDoc.data()!;
        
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
                            
                            await webpush.sendNotification(subscription as any, payload)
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
        } catch (error) {
            console.error(`Error processing user ${userId}:`, error);
        }
    });

    await Promise.all(promises);
    return null;
});
