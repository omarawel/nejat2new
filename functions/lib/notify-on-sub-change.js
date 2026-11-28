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
exports.onSubscriptionChange = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const webpush = __importStar(require("web-push"));
const firestore_1 = require("firebase-admin/firestore");
try {
    if (admin.apps.length === 0) {
        admin.initializeApp();
    }
}
catch (e) {
    console.info("Firebase already initialized.");
}
const db = (0, firestore_1.getFirestore)();
// Helper to get VAPID keys, assuming they are stored in Firestore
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
exports.onSubscriptionChange = functions.region('us-central1').firestore
    .document('users/{userId}/subscriptions/current')
    .onUpdate(async (change, context) => {
    const newValue = change.after.data();
    const previousValue = change.before.data();
    const userId = context.params.userId;
    if (!newValue)
        return null;
    // Check if this was a manual update triggered by an admin
    if (!newValue.manualUpdate) {
        console.log(`Skipping notification for user ${userId}: not a manual update.`);
        return null;
    }
    // Prepare notification content
    let notificationBody = 'Your subscription status has been updated.';
    if (newValue.status === 'active') {
        notificationBody = `Your subscription has been upgraded to the '${newValue.planId}' plan.`;
    }
    else if (newValue.status === 'canceled') {
        notificationBody = `Your '${(previousValue === null || previousValue === void 0 ? void 0 : previousValue.planId) || 'current'}' subscription has been canceled.`;
    }
    else {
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
        return null;
    }
    let vapidKeys;
    try {
        vapidKeys = await getVapidKeys();
    }
    catch (error) {
        console.error("Web push not configured, cannot send notification.", error);
        return null;
    }
    const pushOptions = {
        vapidDetails: {
            subject: 'mailto:contact@nejatpro.com',
            publicKey: vapidKeys.publicKey,
            privateKey: vapidKeys.privateKey,
        },
    };
    // Send a notification to each subscription
    const promises = subscriptionsSnapshot.docs.map(doc => {
        const subscription = doc.data();
        return webpush.sendNotification(subscription, notificationPayload, pushOptions)
            .catch(error => {
            console.error(`Failed to send notification to user ${userId} for subscription ${doc.id}:`, error);
            if (error.statusCode === 410) {
                return doc.ref.delete();
            }
            return null;
        });
    });
    await Promise.all(promises);
    // Remove the manualUpdate flag to prevent re-triggering
    return change.after.ref.update({
        manualUpdate: firestore_1.FieldValue.delete(),
        manualUpdateType: firestore_1.FieldValue.delete(),
    });
});
//# sourceMappingURL=notify-on-sub-change.js.map