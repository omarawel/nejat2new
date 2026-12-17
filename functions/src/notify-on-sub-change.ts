import * as functions from 'firebase-functions';
import * as webpush from 'web-push';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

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
  if (!doc.exists || !doc.data()?.vapidPublicKey || !doc.data()?.vapidPrivateKey) {
    throw new Error('VAPID keys not found in env or Firestore config/apiKeys');
  }
  return {
    publicKey: String(doc.data()!.vapidPublicKey).trim(),
    privateKey: String(doc.data()!.vapidPrivateKey).trim(),
  };
};

export const onSubscriptionChange = functions
  .region('us-central1')
  .firestore.document('users/{userId}/subscriptions/current')
  .onUpdate(async (change, context) => {
    const newValue = change.after.data();
    const previousValue = change.before.data();
    const userId = context.params.userId;

    if (!newValue) return null;

    if (!newValue.manualUpdate) {
      return null;
    }

    let notificationBody = 'Your subscription status has been updated.';
    if (newValue.status === 'active') {
      notificationBody = `Your subscription has been upgraded to the '${newValue.planId}' plan.`;
    } else if (newValue.status === 'canceled') {
      notificationBody = `Your '${previousValue?.planId || 'current'}' subscription has been canceled.`;
    } else {
      notificationBody = `Your subscription status for the '${newValue.planId}' plan is now '${newValue.status}'.`;
    }

    const notificationPayload = JSON.stringify({
      title: 'Nejat Subscription Update',
      body: notificationBody,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      topic: 'account',
      soundEnabled: false,
      url: '/profile',
    });

    const [devicesSnap, topicSubsSnap] = await Promise.all([
      db.collection('users').doc(userId).collection('pushDevices').get(),
      db.collection('users').doc(userId).collection('subscriptionsByTopic').get(),
    ]);

    const seen = new Set<string>();
    const targets: Array<{ sub: webpush.PushSubscription; ref: FirebaseFirestore.DocumentReference; isDevice: boolean }> = [];

    for (const d of devicesSnap.docs) {
      const data = d.data();
      if (data?.endpoint && data?.keys?.p256dh && data?.keys?.auth && !seen.has(data.endpoint)) {
        seen.add(data.endpoint);
        targets.push({
          sub: { endpoint: data.endpoint, keys: data.keys },
          ref: d.ref,
          isDevice: true,
        });
      }
    }

    for (const d of topicSubsSnap.docs) {
      const data = d.data();
      if (data?.endpoint && data?.keys?.p256dh && data?.keys?.auth && !seen.has(data.endpoint)) {
        seen.add(data.endpoint);
        targets.push({
          sub: { endpoint: data.endpoint, keys: data.keys },
          ref: d.ref,
          isDevice: false,
        });
      }
    }

    if (targets.length === 0) {
      return null;
    }

    let vapidKeys;
    try {
      vapidKeys = await getVapidKeys();
    } catch (error) {
      console.error('Web push not configured, cannot send notification.', error);
      return null;
    }

    const pushOptions = {
      TTL: 3600,
      vapidDetails: {
        subject: 'mailto:contact@nejatpro.com',
        publicKey: vapidKeys.publicKey,
        privateKey: vapidKeys.privateKey,
      },
    };

    await Promise.all(
      targets.map((target) =>
        webpush.sendNotification(target.sub, notificationPayload, pushOptions).catch((error) => {
          console.error(`Failed to send notification to user ${userId}:`, error);
          if (error.statusCode === 410 || error.statusCode === 404) {
            if (target.isDevice) {
              return target.ref.delete();
            }
          }
          return null;
        })
      )
    );

    return change.after.ref.update({
      manualUpdate: FieldValue.delete(),
      manualUpdateType: FieldValue.delete(),
    });
  });
