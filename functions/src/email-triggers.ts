
import { onDocumentCreated, onDocumentWritten } from "firebase-functions/v2/firestore";
import * as admin from 'firebase-admin';
import { logger } from "firebase-functions";

// Initialisierung
if (admin.apps.length === 0) {
  admin.initializeApp();
}

const db = admin.firestore();
const MAIL_COLLECTION = 'mail';

/**
 * Trigger: Willkommens-E-Mail bei Neuregistrierung
 */
export const onUserSignupEmail = onDocumentCreated({
  document: "users/{userId}",
  region: "nam5"
}, async (event) => {
  const snap = event.data;
  if (!snap) return;

  const userData = snap.data();
  const email = userData.email;
  const name = userData.displayName || 'User';

  logger.info(`Neuer Nutzer registriert: ${email}. Erstelle Willkommens-E-Mail.`);

  if (!email) {
    logger.warn("Keine E-Mail-Adresse für Nutzer gefunden. Breche ab.");
    return;
  }

  try {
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
    logger.info("Willkommens-E-Mail erfolgreich in die Warteschlange gestellt.");
  } catch (error) {
    logger.error("Fehler beim Erstellen der Willkommens-E-Mail:", error);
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
  const userEmail = submission.email;
  const userName = submission.name;
  const subject = submission.subject;
  const message = submission.message;

  logger.info(`Neue Kontaktanfrage von: ${userEmail}`);

  try {
    // 1. Bestätigung an den Nutzer
    await db.collection(MAIL_COLLECTION).add({
      to: userEmail,
      message: {
        subject: 'Nachricht erhalten / Message received - Nejat Pro',
        html: `<p>Hallo ${userName},</p><p>vielen Dank für deine Nachricht. Wir melden uns bald.</p>`,
      },
      createdAt: admin.firestore.Timestamp.now(),
    });

    // 2. Info an den Admin
    await db.collection(MAIL_COLLECTION).add({
      to: 'support@nejat.com', 
      message: {
        subject: `NEUE KONTAKTANFRAGE: ${subject}`,
        html: `<h3>Nachricht von ${userName} (${userEmail})</h3><p>${message}</p>`,
      },
      createdAt: admin.firestore.Timestamp.now(),
    });
    logger.info("Kontakt-E-Mails erfolgreich erstellt.");
  } catch (error) {
    logger.error("Fehler beim Erstellen der Kontakt-E-Mails:", error);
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

  if (!newData || newData.status !== 'active') return;
  if (oldData && oldData.status === 'active') return; // Schon aktiv

  const userId = event.params.userId;
  
  try {
    const userDoc = await db.collection('users').doc(userId).get();
    const email = userDoc.data()?.email;

    if (!email) return;

    await db.collection(MAIL_COLLECTION).add({
      to: email,
      message: {
        subject: 'Dein Nejat Pro Upgrade ist aktiv!',
        html: `<h1 style="color: #f97316;">Mabruk!</h1><p>Dein Upgrade auf <strong>${newData.planId}</strong> war erfolgreich.</p>`,
      },
      createdAt: admin.firestore.Timestamp.now(),
    });
    logger.info(`Abo-Bestätigung für ${email} gesendet.`);
  } catch (error) {
    logger.error("Fehler bei Abo-E-Mail:", error);
  }
});
