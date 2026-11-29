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
exports.onSubscriptionActivatedEmail = exports.onContactSubmissionEmail = exports.onUserSignupEmail = void 0;
const firestore_1 = require("firebase-functions/v2/firestore");
const app_1 = require("firebase-admin/app");
const firestore_2 = require("firebase-admin/firestore");
const logger = __importStar(require("firebase-functions/logger"));
// Initialisierung
if ((0, app_1.getApps)().length === 0) {
    (0, app_1.initializeApp)();
}
const db = (0, firestore_2.getFirestore)();
const MAIL_COLLECTION = 'mail';
const ADMIN_EMAIL = 'info@nejatpro.com';
/**
 * Trigger: Willkommens-E-Mail bei Neuregistrierung & Admin-Info
 */
exports.onUserSignupEmail = (0, firestore_1.onDocumentWritten)({
    document: "users/{userId}",
    region: "nam5"
}, async (event) => {
    var _a, _b;
    const beforeData = ((_a = event.data) === null || _a === void 0 ? void 0 : _a.before.exists) ? event.data.before.data() : null;
    const afterData = ((_b = event.data) === null || _b === void 0 ? void 0 : _b.after.exists) ? event.data.after.data() : null;
    // Nur ausführen, wenn das Dokument neu erstellt wurde (beforeData existiert nicht)
    if (beforeData || !afterData) {
        return;
    }
    const email = afterData.email;
    const name = afterData.displayName || 'User';
    const userId = event.params.userId;
    logger.info(`Signup Trigger: Neuer Nutzer erkannt ${userId} (${email})`);
    if (!email) {
        logger.warn("Signup Trigger: Keine E-Mail-Adresse im Dokument gefunden.");
        return;
    }
    try {
        // 1. Willkommens-E-Mail an den Nutzer
        await db.collection(MAIL_COLLECTION).add({
            to: email,
            message: {
                subject: 'Willkommen bei Nejat Pro / Welcome to Nejat Pro',
                html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #f97316;">Assalamu Alaikum, ${name}!</h2>
            <p>Vielen Dank für deine Registrierung bei <strong>Nejat Pro</strong>, deinem digitalen Begleiter für den islamischen Alltag.</p>
            <p>Entdecke jetzt unsere Funktionen: Koran, Gebetszeiten, KI-Gelehrter und vieles mehr.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 14px; color: #666;">Thank you for joining <strong>Nejat Pro</strong>. Explore the Quran, Prayer Times, AI Scholar and more.</p>
            <p><a href="https://nejatpro.com/dashboard" style="background-color: #f97316; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Zum Dashboard / To Dashboard</a></p>
          </div>
        `,
            },
            createdAt: firestore_2.Timestamp.now(),
        });
        // 2. Benachrichtigung an den Admin
        await db.collection(MAIL_COLLECTION).add({
            to: ADMIN_EMAIL,
            message: {
                subject: `🚀 NEUER NUTZER: ${name}`,
                html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h2 style="color: #2563eb;">System-Info: Neue Registrierung</h2>
            <p>Ein neuer Benutzer hat sich auf Nejat Pro angemeldet.</p>
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Name:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${name}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>E-Mail:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${email}</td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>User ID:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;"><code>${userId}</code></td>
              </tr>
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;"><strong>Provider:</strong></td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${afterData.provider || 'E-Mail/Password'}</td>
              </tr>
            </table>
            <p style="margin-top: 20px; font-size: 12px; color: #999;">Zeitpunkt: ${new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' })}</p>
          </div>
        `,
            },
            createdAt: firestore_2.Timestamp.now(),
        });
        logger.info(`Signup Trigger: E-Mails für ${email} und Admin erfolgreich in die Queue geschrieben.`);
    }
    catch (error) {
        logger.error("Signup Trigger: Kritischer Fehler beim Schreiben in die mail-Collection:", error);
    }
});
/**
 * Trigger: Kontaktformular-Bestätigung
 */
exports.onContactSubmissionEmail = (0, firestore_1.onDocumentCreated)({
    document: "contactSubmissions/{submissionId}",
    region: "nam5"
}, async (event) => {
    const snap = event.data;
    if (!snap)
        return;
    const submission = snap.data();
    const userEmail = submission === null || submission === void 0 ? void 0 : submission.email;
    const userName = submission === null || submission === void 0 ? void 0 : submission.name;
    const subject = submission === null || submission === void 0 ? void 0 : submission.subject;
    const message = submission === null || submission === void 0 ? void 0 : submission.message;
    logger.info(`Contact Trigger: Neue Anfrage von ${userEmail}`);
    if (!userEmail)
        return;
    try {
        // 1. Bestätigung an den Nutzer
        await db.collection(MAIL_COLLECTION).add({
            to: userEmail,
            message: {
                subject: 'Nachricht erhalten / Message received - Nejat Pro',
                html: `<p>Hallo ${userName},</p><p>vielen Dank für deine Nachricht. Wir haben dein Anliegen erhalten und melden uns bald.</p>`,
            },
            createdAt: firestore_2.Timestamp.now(),
        });
        // 2. Info an den Admin
        await db.collection(MAIL_COLLECTION).add({
            to: ADMIN_EMAIL,
            message: {
                subject: `NEUE KONTAKTANFRAGE: ${subject}`,
                html: `<h3>Nachricht von ${userName} (${userEmail})</h3><p>${message}</p>`,
            },
            createdAt: firestore_2.Timestamp.now(),
        });
        logger.info("Contact Trigger: E-Mails erfolgreich in die Queue geschrieben.");
    }
    catch (error) {
        logger.error("Contact Trigger: Fehler:", error);
    }
});
/**
 * Trigger: Abonnement-Aktivierung
 */
exports.onSubscriptionActivatedEmail = (0, firestore_1.onDocumentWritten)({
    document: "users/{userId}/subscriptions/current",
    region: "nam5"
}, async (event) => {
    var _a;
    const change = event.data;
    if (!change)
        return;
    const newData = change.after.exists ? change.after.data() : null;
    const oldData = change.before.exists ? change.before.data() : null;
    // Nur senden, wenn Status auf 'active' wechselt
    if (!newData || newData.status !== 'active')
        return;
    if (oldData && oldData.status === 'active')
        return;
    const userId = event.params.userId;
    logger.info(`Subscription Trigger: Aktiviere E-Mail für User ${userId}`);
    try {
        const userDoc = await db.collection('users').doc(userId).get();
        const email = (_a = userDoc.data()) === null || _a === void 0 ? void 0 : _a.email;
        if (!email) {
            logger.warn("Subscription Trigger: Keine E-Mail für Nutzer gefunden.");
            return;
        }
        await db.collection(MAIL_COLLECTION).add({
            to: email,
            message: {
                subject: 'Dein Nejat Pro Upgrade ist aktiv!',
                html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h1 style="color: #f97316;">Mabruk!</h1>
            <p>Dein Upgrade auf den Plan <strong>${newData.planId}</strong> war erfolgreich.</p>
            <p>Du hast nun vollen Zugriff auf alle Pro-Funktionen und eine werbefreie Erfahrung.</p>
          </div>
        `,
            },
            createdAt: firestore_2.Timestamp.now(),
        });
        logger.info(`Subscription Trigger: Bestätigung für ${email} gesendet.`);
    }
    catch (error) {
        logger.error("Subscription Trigger: Fehler:", error);
    }
});
//# sourceMappingURL=email-triggers.js.map