
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as webpush from 'web-push';

try {
  admin.initializeApp();
} catch (e) {
  console.info("Firebase already initialized.");
}

const db = admin.firestore();

// Configure web-push with VAPID keys
// In a real application, fetch these from a secure location (e.g., Firebase secret manager or environment config)
const vapidKeys = {
  publicKey: functions.config().vapid?.public_key || process.env.VAPID_PUBLIC_KEY || '',
  privateKey: functions.config().vapid?.private_key || process.env.VAPID_PRIVATE_KEY || '',
};

if (!vapidKeys.publicKey || !vapidKeys.privateKey) {
    console.error("VAPID keys are not configured. Please set them in Firebase environment config or .env file.");
} else {
    webpush.setVapidDetails(
      'mailto:support@nejat.com',
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );
}

// Function to save a push subscription to Firestore
export const saveSubscription = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated.');
  }

  const subscription = data.subscription;
  const topic = data.topic; // e.g., 'verse_of_day'

  if (!subscription || !topic) {
    throw new functions.https.HttpsError('invalid-argument', 'Subscription and topic are required.');
  }

  const userId = context.auth.uid;
  const subscriptionRef = db.collection('users').doc(userId).collection('subscriptionsByTopic').doc(topic);
  
  await subscriptionRef.set(subscription);

  // Send a confirmation notification
  try {
    await webpush.sendNotification(subscription, JSON.stringify({
        title: 'Nejat Reminders',
        body: `You are now subscribed to ${topic} reminders!`,
        icon: '/icons/icon-192x192.png',
    }));
  } catch(error) {
      console.error("Error sending confirmation push notification:", error);
      // Don't throw error back to client, just log it.
  }

  return { success: true };
});

// Function to remove a push subscription from Firestore
export const unsubscribe = functions.https.onCall(async (data, context) => {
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
