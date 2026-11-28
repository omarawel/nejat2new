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
exports.unsubscribe = exports.saveSubscription = void 0;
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
const getVapidKeys = async () => {
    const docRef = db.collection('config').doc('apiKeys');
    const doc = await docRef.get();
    if (!doc.exists) {
        throw new Error('VAPID configuration not found in Firestore.');
    }
    const data = doc.data();
    if (!(data === null || data === void 0 ? void 0 : data.vapidPublicKey) || !(data === null || data === void 0 ? void 0 : data.vapidPrivateKey)) {
        throw new Error('VAPID keys are missing from Firestore configuration.');
    }
    return {
        publicKey: data.vapidPublicKey,
        privateKey: data.vapidPrivateKey
    };
};
let webPushConfigured = null;
const configureWebPush = async () => {
    try {
        const vapidKeys = await getVapidKeys();
        webpush.setVapidDetails('mailto:contact@nejatpro.com', vapidKeys.publicKey, vapidKeys.privateKey);
        return true;
    }
    catch (error) {
        console.error("Failed to configure web-push:", error);
        return false;
    }
};
webPushConfigured = configureWebPush();
exports.saveSubscription = functions.region('us-central1').https.onCall(async (data, context) => {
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
    }
    catch (error) {
        console.error("Error sending confirmation push notification:", error);
    }
    return { success: true };
});
exports.unsubscribe = functions.region('us-central1').https.onCall(async (data, context) => {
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
//# sourceMappingURL=push-notifications.js.map