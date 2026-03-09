
import { onDocumentCreated, onDocumentWritten } from "firebase-functions/v2/firestore";
import * as admin from 'firebase-admin';
import * as logger from "firebase-functions/logger";

// Initialisierung
if (admin.apps.length === 0) {
  admin.initializeApp();
}

const db = admin.firestore();
const MAIL_COLLECTION = 'mail';
const ADMIN_EMAIL = 'support@nejat.com';

/**
 * Trigger: Willkommens-E-Mail bei Neuregistrierung & Admin-Info
 */
export const onUserSignupEmail = onDocumentWritten({
  document: "users/{userId}",
  region: "nam5" 
}, async (event) => {
  const beforeData = event.data?.before.exists ? event.data.before.data() : null;
  const afterData = event.data?.after.exists ? event.data.after.data() : null;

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
      createdAt: admin.firestore.Timestamp.now(),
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
      createdAt: admin.firestore.Timestamp.now(),
    });

    logger.info(`Signup Trigger: E-Mails für ${email} und Admin erfolgreich in die Queue geschrieben.`);
  } catch (error) {
    logger.error("Signup Trigger: Kritischer Fehler beim Schreiben in die mail-Collection:", error);
  }
});

/**
 * Trigger: Kontaktformular-Bestätigung
 */
export const onContactSubmissionEmail = onDocumentCreated({
  document: "contactSubmissions/{submissionId}",
  region: "nam5"
}, async (event) => {
  const snap = event.data;
  if (!snap) return;

  const submission = snap.data();
  const userEmail = submission?.email;
  const userName = submission?.name;
  const subject = submission?.subject;
  const message = submission?.message;

  logger.info(`Contact Trigger: Neue Anfrage von ${userEmail}`);

  if (!userEmail) return;

  try {
    // 1. Bestätigung an den Nutzer
    await db.collection(MAIL_COLLECTION).add({
      to: userEmail,
      message: {
        subject: 'Nachricht erhalten / Message received - Nejat Pro',
        html: `<p>Hallo ${userName},</p><p>vielen Dank für deine Nachricht. Wir haben dein Anliegen erhalten und melden uns bald.</p>`,
      },
      createdAt: admin.firestore.Timestamp.now(),
    });

    // 2. Info an den Admin
    await db.collection(MAIL_COLLECTION).add({
      to: ADMIN_EMAIL, 
      message: {
        subject: `NEUE KONTAKTANFRAGE: ${subject}`,
        html: `<h3>Nachricht von ${userName} (${userEmail})</h3><p>${message}</p>`,
      },
      createdAt: admin.firestore.Timestamp.now(),
    });
    logger.info("Contact Trigger: E-Mails erfolgreich in die Queue geschrieben.");
  } catch (error) {
    logger.error("Contact Trigger: Fehler:", error);
  }
});

/**
 * Trigger: Abonnement-Aktivierung
 */
export const onSubscriptionActivatedEmail = onDocumentWritten({
  document: "users/{userId}/subscriptions/current",
  region: "nam5"
}, async (event) => {
  const change = event.data;
  if (!change) return;

  const newData = change.after.exists ? change.after.data() : null;
  const oldData = change.before.exists ? change.before.data() : null;

  // Nur senden, wenn Status auf 'active' wechselt
  if (!newData || newData.status !== 'active') return;
  if (oldData && oldData.status === 'active') return; 

  const userId = event.params.userId;
  logger.info(`Subscription Trigger: Aktiviere E-Mail für User ${userId}`);
  
  try {
    const userDoc = await db.collection('users').doc(userId).get();
    const email = userDoc.data()?.email;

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
      createdAt: admin.firestore.Timestamp.now(),
    });
    logger.info(`Subscription Trigger: Bestätigung für ${email} gesendet.`);
  } catch (error) {
    logger.error("Subscription Trigger: Fehler:", error);
  }
});
