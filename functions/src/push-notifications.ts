import * as functions from 'firebase-functions';
import * as webpush from 'web-push';
import * as crypto from 'crypto';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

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
  if (!doc.exists) {
    throw new Error('VAPID configuration not found in Firestore.');
  }
  const data = doc.data();
  if (!data?.vapidPublicKey || !data?.vapidPrivateKey) {
    throw new Error('VAPID keys are missing from Firestore configuration.');
  }
  return {
    publicKey: String(data.vapidPublicKey).trim(),
    privateKey: String(data.vapidPrivateKey).trim(),
  };
};

let webPushConfigured: Promise<boolean> | null = null;
const configureWebPush = async () => {
  try {
    const vapidKeys = await getVapidKeys();
    webpush.setVapidDetails(
      'mailto:contact@nejatpro.com',
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );
    return true;
  } catch (error) {
    console.error('Failed to configure web-push:', error);
    return false;
  }
};

webPushConfigured = configureWebPush();

export const saveSubscription = functions
  .region('us-central1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
    }

    if (!(await webPushConfigured)) {
      webPushConfigured = configureWebPush();
      if (!(await webPushConfigured)) {
        throw new functions.https.HttpsError(
          'internal',
          'VAPID keys are not configured on the server.'
        );
      }
    }

    const subscription = data.subscription;
    const topic = typeof data.topic === 'string' ? data.topic.trim() : '';

    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth || !topic) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Valid subscription and topic are required.'
      );
    }

    const userId = context.auth.uid;
    const now = Timestamp.now();

    const deviceId = `dev_${crypto
      .createHash('sha256')
      .update(String(subscription.endpoint))
      .digest('hex')
      .slice(0, 32)}`;

    await Promise.all([
      db
        .collection('users')
        .doc(userId)
        .collection('pushDevices')
        .doc(deviceId)
        .set(
          {
            endpoint: subscription.endpoint,
            expirationTime: subscription.expirationTime ?? null,
            keys: {
              p256dh: subscription.keys.p256dh,
              auth: subscription.keys.auth,
            },
            updatedAt: now,
          },
          { merge: true }
        ),
      db
        .collection('users')
        .doc(userId)
        .collection('subscriptionsByTopic')
        .doc(topic)
        .set(
          {
            topic,
            enabled: true,
            endpoint: subscription.endpoint,
            expirationTime: subscription.expirationTime ?? null,
            keys: {
              p256dh: subscription.keys.p256dh,
              auth: subscription.keys.auth,
            },
            updatedAt: now,
          },
          { merge: true }
        ),
    ]);

    try {
      await webpush.sendNotification(
        subscription,
        JSON.stringify({
          title: 'Nejat Pro',
          body: `Erinnerung aktiviert: ${topic.replace(/_/g, ' ')}`,
          icon: '/icon-192.png',
          badge: '/icon-192.png',
          topic,
          soundEnabled: false,
          url: topic === 'azan' ? '/azan' : '/reminders',
        })
      );
    } catch (error) {
      console.error('Error sending confirmation push notification:', error);
    }

    return { success: true };
  });

export const unsubscribe = functions
  .region('us-central1')
  .https.onCall(async (data, context) => {
    if (!context.auth) {
      throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
    }

    const topic = typeof data.topic === 'string' ? data.topic.trim() : '';

    if (!topic) {
      throw new functions.https.HttpsError('invalid-argument', 'Topic is required.');
    }

    const userId = context.auth.uid;
    const subscriptionRef = db
      .collection('users')
      .doc(userId)
      .collection('subscriptionsByTopic')
      .doc(topic);

    await subscriptionRef.delete();

    return { success: true };
  });
