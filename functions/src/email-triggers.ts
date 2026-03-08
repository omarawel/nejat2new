
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Initialisierung (falls nicht bereits geschehen)
if (admin.apps.length === 0) {
  admin.initializeApp();
}

const db = admin.firestore();

// Der Name der Collection muss mit der Konfiguration der Extension übereinstimmen
const MAIL_COLLECTION = 'mail';

/**
 * Trigger: Willkommens-E-Mail bei Neuregistrierung
 */
export const onUserSignupEmail = functions.region('us-central1').firestore
  .document('users/{userId}')
  .onCreate(async (snap, context) => {
    const userData = snap.data();
    const email = userData.email;
    const name = userData.displayName || 'User';

    if (!email) return null;

    return db.collection(MAIL_COLLECTION).add({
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
    });
  });

/**
 * Trigger: Kontaktformular-Bestätigung & Admin-Info
 */
export const onContactSubmissionEmail = functions.region('us-central1').firestore
  .document('contactSubmissions/{submissionId}')
  .onCreate(async (snap, context) => {
    const submission = snap.data();
    const userEmail = submission.email;
    const userName = submission.name;
    const subject = submission.subject;
    const message = submission.message;

    // 1. Bestätigung an den Nutzer
    await db.collection(MAIL_COLLECTION).add({
      to: userEmail,
      message: {
        subject: 'Wir haben deine Nachricht erhalten / We received your message',
        html: `
          <p>Hallo ${userName},</p>
          <p>vielen Dank für deine Nachricht an Nejat Pro. Unser Team wird sich so schnell wie möglich bei dir melden.</p>
          <blockquote style="border-left: 4px solid #f97316; padding-left: 10px; color: #555;">
            <strong>Deine Nachricht:</strong><br/>
            ${message}
          </blockquote>
          <p>Barakallahu Feek,<br/>Dein Nejat Pro Team</p>
        `,
      },
    });

    // 2. Info an den Admin
    return db.collection(MAIL_COLLECTION).add({
      to: 'support@nejat.com', 
      message: {
        subject: `NEUE KONTAKTANFRAGE: ${subject}`,
        html: `
          <h3>Neue Nachricht von ${userName} (${userEmail})</h3>
          <p><strong>Betreff:</strong> ${subject}</p>
          <p><strong>Nachricht:</strong></p>
          <p>${message}</p>
          <hr />
          <p><a href="https://nejatpro.com/admin/contact">In der Admin-Konsole ansehen</a></p>
        `,
      },
    });
  });

/**
 * Trigger: Abonnement-Aktivierung
 */
export const onSubscriptionActivatedEmail = functions.region('us-central1').firestore
  .document('users/{userId}/subscriptions/current')
  .onWrite(async (change, context) => {
    const newData = change.after.exists ? change.after.data() : null;
    const oldData = change.before.exists ? change.before.data() : null;

    if (!newData || newData.status !== 'active') return null;
    
    if (oldData && oldData.status === 'active') return null;

    const userId = context.params.userId;
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    const email = userData?.email;
    const planId = newData.planId;

    if (!email) return null;

    return db.collection(MAIL_COLLECTION).add({
      to: email,
      message: {
        subject: 'Dein Nejat Pro Upgrade ist aktiv! / Your Upgrade is Active!',
        html: `
          <div style="font-family: sans-serif; text-align: center;">
            <h1 style="color: #f97316;">Mabruk!</h1>
            <p>Dein Upgrade auf den <strong>${planId.toUpperCase()}</strong> Plan war erfolgreich.</p>
            <p>Du hast nun Zugriff auf alle Premium-Funktionen wie Offline-Koran, KI-Gelehrter und eine werbefreie Erfahrung.</p>
            <p>Vielen Dank für deine Unterstützung!</p>
            <p><a href="https://nejatpro.com/dashboard" style="display: inline-block; background-color: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Jetzt Premium-Features nutzen</a></p>
          </div>
        `,
      },
    });
  });
