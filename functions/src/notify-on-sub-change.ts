
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import * as webpush from 'web-push';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

try {
  if (admin.apps.length === 0) {
    admin.initializeApp();
  }
} catch (e) {
  console.info("Firebase already initialized.");
}

const db = getFirestore();

// Helper to get VAPID keys, assuming they are stored in Firestore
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

let webPushConfigured: Promise<boolean> | null = null;
const configureWebPush = async () => {
    try {
        const vapidKeys = await getVapidKeys();
        webpush.setVapidDetails(
            'mailto:support@nejat.com',
            vapidKeys.publicKey,
            vapidKeys.privateKey
        );
        return true;
    } catch (error) {
        console.error("Failed to configure web-push:", error);
        return false;
    }
};

webPushConfigured = configureWebPush();


export const onSubscriptionChange = functions.firestore
    .document('users/{userId}/subscriptions/current')
    .onUpdate(async (change, context) => {
        const newValue = change.after.data();
        const previousValue = change.before.data();
        const userId = context.params.userId;
        
        // Check if this was a manual update triggered by an admin
        if (!newValue.manualUpdate) {
            console.log(`Skipping notification for user ${userId}: not a manual update.`);
            return null;
        }

        // Prepare notification content
        let notificationBody = 'Your subscription status has been updated.';
        if (newValue.status === 'active') {
             notificationBody = `Your subscription has been upgraded to the '${newValue.planId}' plan.`;
        } else if (newValue.status === 'canceled') {
            notificationBody = `Your '${previousValue.planId}' subscription has been canceled.`;
        } else {
             notificationBody = `Your subscription status for the '${newValue.planId}' plan is now '${newValue.status}'.`;
        }

        const notificationPayload = JSON.stringify({
            title: 'Nejat Subscription Update',
            body: notificationBody,
            icon: '/icons/icon-192x192.png',
        });
        
        // Fetch all of the user's push subscriptions
        const subscriptionsSnapshot = await db.collection('users').doc(userId).collection('subscriptionsByTopic').get();
        if (subscriptionsSnapshot.empty) {
            console.log(`User ${userId} has no push notification subscriptions.`);
        }

        if (!await webPushConfigured) {
             console.error("Web push not configured, cannot send notification.");
             return null;
        }

        // Send a notification to each subscription
        const promises = subscriptionsSnapshot.docs.map(doc => {
            const subscription = doc.data();
            return webpush.sendNotification(subscription, notificationPayload)
                .catch(error => {
                    console.error(`Failed to send notification to user ${userId} for subscription ${doc.id}:`, error);
                    // Optionally, delete expired/invalid subscriptions
                    if (error.statusCode === 410) {
                       return doc.ref.delete();
                    }
                    return null;
                });
        });

        await Promise.all(promises);

        // Remove the manualUpdate flag to prevent re-triggering
        return change.after.ref.update({
            manualUpdate: FieldValue.delete(),
            manualUpdateType: FieldValue.delete(),
        });
    });
