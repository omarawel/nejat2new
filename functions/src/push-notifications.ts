
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as webpush from 'web-push';
import { getFirestore } from 'firebase-admin/firestore';

try {
  if (admin.apps.length === 0) {
    admin.initializeApp();
  }
} catch (e) {
  console.info("Firebase already initialized.");
}

const db = getFirestore();

const getVapidKeys = async () => {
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
        publicKey: data.vapidPublicKey,
        privateKey: data.vapidPrivateKey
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
        console.error("Failed to configure web-push:", error);
        return false;
    }
}

webPushConfigured = configureWebPush();

export const saveSubscription = functions.region('us-central1').https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }
  
  if (!await webPushConfigured) {
      webPushConfigured = configureWebPush();
      if (!await webPushConfigured) {
        throw new functions.https.HttpsError('internal', 'VAPID keys are not configured on the server.');
      }
  }

  const subscription = data.subscription;
  const topic = data.topic; 

  if (!subscription || !topic) {
    throw new functions.https.HttpsError('invalid-argument', 'Subscription and topic are required.');
  }

  const userId = context.auth.uid;
  const subscriptionRef = db.collection('users').doc(userId).collection('subscriptionsByTopic').doc(topic);
  
  await subscriptionRef.set(subscription);

  try {
    await webpush.sendNotification(subscription, JSON.stringify({
        title: 'Nejat Reminders',
        body: `You are now subscribed to ${topic.replace(/_/g, ' ')} reminders!`,
        icon: '/icons/icon-192x192.png',
    }));
  } catch(error) {
      console.error("Error sending confirmation push notification:", error);
  }

  return { success: true };
});

export const unsubscribe = functions.region('us-central1').https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const topic = data.topic;

  if (!topic) {
    throw new functions.https.HttpsError('invalid-argument', 'Topic is required.');
  }

  const userId = context.auth.uid;
  const subscriptionRef = db.collection('users').doc(userId).collection('subscriptionsByTopic').doc(topic);

  await subscriptionRef.delete();

  return { success: true };
});
