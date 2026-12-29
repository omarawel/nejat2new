import { onDocumentCreated, onDocumentWritten } from "firebase-functions/v2/firestore";
import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import * as logger from "firebase-functions/logger";

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();
const MAIL_COLLECTION = "mail";
const OFFICIAL_EMAIL = "contact@nejatpro.com";
const DEFAULT_FROM = `Nejat Pro <${OFFICIAL_EMAIL}>`;
const BOOTSTRAPPED_ADMIN_EMAIL = "omerawel7@gmail.com";
const SITE_URL = "https://www.nejatpro.com";

const BRAND_EMERALD = "#064E2B";
const BRAND_GOLD = "#D89E28";
const BRAND_TEXT = "#1F2937";
const BRAND_MUTED = "#6B7280";
const BRAND_BG = "#F4F7F5";

function escapeHtml(value: unknown): string {
  const str = value == null ? "" : String(value);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeaderText(value: unknown, maxLen = 180): string {
  const str = value == null ? "" : String(value);
  return str.replace(/[\r\n\0-\x1f\x7f]+/g, " ").trim().slice(0, maxLen);
}

function isValidEmail(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  if (/[\r\n\s]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function sanitizeMailDocId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/_+/g, "_").slice(0, 120) || `mail_${Date.now()}`;
}

function isAlreadyExistsError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  const msg = String((err as { message?: unknown }).message || "");
  return (
    code === 6 ||
    code === "already-exists" ||
    msg.includes("ALREADY_EXISTS") ||
    msg.includes("already exists")
  );
}

function formatBerlinTimestamp(): string {
  try {
    return new Date().toLocaleString("de-DE", {
      timeZone: "Europe/Berlin",
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return new Date().toISOString();
  }
}

function renderBrandedEmailHtml(opts: {
  title: string;
  subtitle?: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const ctaBlock =
    opts.ctaLabel && opts.ctaUrl
      ? `<div style="margin: 24px 0 8px;">
          <a href="${escapeHtml(opts.ctaUrl)}" style="display: inline-block; background-color: ${BRAND_EMERALD}; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 8px; border: 1px solid ${BRAND_GOLD};">
            ${escapeHtml(opts.ctaLabel)}
          </a>
        </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin: 0; padding: 0; background-color: ${BRAND_BG}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${BRAND_TEXT};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: ${BRAND_BG}; padding: 24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
        <tr>
          <td style="background-color: ${BRAND_EMERALD}; padding: 24px 28px; border-bottom: 4px solid ${BRAND_GOLD};">
            <div style="color: ${BRAND_GOLD}; font-size: 12px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;">Nejat Pro</div>
            <h1 style="margin: 6px 0 0; color: #ffffff; font-size: 22px; line-height: 1.3; font-weight: 700;">${escapeHtml(opts.title)}</h1>
            ${opts.subtitle ? `<p style="margin: 6px 0 0; color: #D1FAE5; font-size: 13px;">${escapeHtml(opts.subtitle)}</p>` : ""}
          </td>
        </tr>
        <tr><td style="padding: 28px; font-size: 15px; line-height: 1.6; color: ${BRAND_TEXT};">${opts.bodyHtml}${ctaBlock}</td></tr>
        <tr>
          <td style="background-color: #F9FAFB; padding: 18px 28px; border-top: 1px solid #E5E7EB; font-size: 12px; color: ${BRAND_MUTED}; line-height: 1.5;">
            <div><strong>Nejat Pro</strong> · <a href="${SITE_URL}" style="color: ${BRAND_EMERALD}; text-decoration: none;">www.nejatpro.com</a></div>
            <div>Kontakt / Contact: <a href="mailto:${OFFICIAL_EMAIL}" style="color: ${BRAND_EMERALD}; text-decoration: none;">${OFFICIAL_EMAIL}</a></div>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function renderDetailTable(rows: Array<[string, string]>): string {
  const trs = rows
    .map(
      ([label, value]) => `<tr>
        <td style="padding: 8px 10px; border-bottom: 1px solid #E5E7EB; font-weight: 600; color: ${BRAND_EMERALD}; width: 36%; vertical-align: top; font-size: 13px;">${escapeHtml(label)}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #E5E7EB; color: ${BRAND_TEXT}; word-break: break-word; font-size: 13px;">${escapeHtml(value)}</td>
      </tr>`
    )
    .join("");
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 16px 0; border: 1px solid #E5E7EB;">${trs}</table>`;
}

async function resolveAdminEmails(): Promise<string[]> {
  const recipients = new Set<string>([OFFICIAL_EMAIL]);
  let foundInUsers = false;

  try {
    const snap = await db.collection("users").where("isAdmin", "==", true).get();
    for (const docSnap of snap.docs) {
      const email = docSnap.data()?.email;
      if (isValidEmail(email)) {
        recipients.add(normalizeEmail(email));
        foundInUsers = true;
      }
    }
  } catch (err) {
    logger.warn("resolveAdminEmails: failed to query users with isAdmin==true", err);
  }

  if (!foundInUsers) {
    recipients.add(BOOTSTRAPPED_ADMIN_EMAIL);
  }

  return Array.from(recipients);
}

async function enqueueMailOnce(
  rawDocId: string,
  opts: {
    to: string | string[];
    subject: string;
    text: string;
    html: string;
    replyTo?: string;
    eventType: string;
  }
): Promise<boolean> {
  const docId = sanitizeMailDocId(rawDocId);
  const recipients = Array.isArray(opts.to)
    ? Array.from(new Set(opts.to.filter(isValidEmail).map(normalizeEmail)))
    : isValidEmail(opts.to)
    ? [normalizeEmail(opts.to)]
    : [];

  if (recipients.length === 0) return false;

  try {
    await db.collection(MAIL_COLLECTION).doc(docId).create({
      to: recipients.length === 1 ? recipients[0] : recipients,
      from: DEFAULT_FROM,
      replyTo: opts.replyTo && isValidEmail(opts.replyTo) ? normalizeEmail(opts.replyTo) : OFFICIAL_EMAIL,
      message: {
        subject: sanitizeHeaderText(opts.subject, 200),
        text: String(opts.text || "").slice(0, 20000),
        html: String(opts.html || "").slice(0, 50000),
      },
      eventType: sanitizeHeaderText(opts.eventType, 60),
      createdAt: Timestamp.now(),
    });
    return true;
  } catch (err) {
    if (isAlreadyExistsError(err)) {
      logger.info(`enqueueMailOnce: skipped duplicate mail/${docId}`);
      return false;
    }
    throw err;
  }
}

/**
 * Trigger: Welcome email to new user (Email/Password & Google) + Admin alert
 */
export const onUserSignupEmail = onDocumentWritten(
  { document: "users/{userId}", region: "nam5" },
  async (event) => {
    const beforeData = event.data?.before.exists ? event.data.before.data() : null;
    const afterData = event.data?.after.exists ? event.data.after.data() : null;

    if (beforeData || !afterData) return;

    const rawEmail = afterData.email;
    const userId = event.params.userId;
    if (!isValidEmail(rawEmail)) {
      logger.warn(`Signup Trigger: invalid/missing email for ${userId}`);
      return;
    }

    const email = normalizeEmail(rawEmail);
    const name = sanitizeHeaderText(afterData.displayName || "Member", 120);
    const provider = sanitizeHeaderText(afterData.provider || "Email/Password", 60);
    const country = sanitizeHeaderText(afterData.country || "—", 80);
    const timestamp = formatBerlinTimestamp();

    try {
      await enqueueMailOnce(`welcome_user_${userId}`, {
        to: email,
        eventType: "signup_welcome",
        subject: "Willkommen bei Nejat Pro / Welcome to Nejat Pro",
        text: `Assalamu Alaikum ${name}!\n\nVielen Dank für deine Registrierung bei Nejat Pro (${SITE_URL}).\nThank you for joining Nejat Pro (${SITE_URL}).\n\nSupport: ${OFFICIAL_EMAIL}`,
        html: renderBrandedEmailHtml({
          title: "Willkommen bei Nejat Pro / Welcome to Nejat Pro",
          subtitle: "Assalamu Alaikum",
          bodyHtml: `
            <p style="margin-top: 0;"><strong>Assalamu Alaikum, ${escapeHtml(name)}!</strong></p>
            <p>Vielen Dank für deine Registrierung bei <strong>Nejat Pro</strong> – deinem digitalen Begleiter für den islamischen Alltag.</p>
            <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
            <p>Thank you for joining <strong>Nejat Pro</strong>. Explore the Quran, Prayer Times, Qibla Compass, Hadiths, Zakat Calculator, and more.</p>
          `,
          ctaLabel: "Nejat Pro öffnen / Open Nejat Pro",
          ctaUrl: SITE_URL,
        }),
      });

      const adminRecipients = await resolveAdminEmails();
      await enqueueMailOnce(`admin_new_user_${userId}`, {
        to: adminRecipients,
        replyTo: email,
        eventType: "admin_new_user",
        subject: `[Nejat Pro] Neuer Nutzer / New User: ${name}`,
        text: `New user signup: ${name} (${email}) | Provider: ${provider} | Country: ${country} | UID: ${userId} | Time: ${timestamp}`,
        html: renderBrandedEmailHtml({
          title: "Neue Registrierung / New User Signup",
          subtitle: "Nejat Pro Admin Notification",
          bodyHtml: `
            <p style="margin-top: 0;">Ein neuer Benutzer hat sich auf <strong>Nejat Pro</strong> registriert.</p>
            ${renderDetailTable([
              ["Name", name],
              ["E-Mail / Email", email],
              ["Provider", provider],
              ["Land / Country", country],
              ["User ID", userId],
              ["Zeitpunkt / Time", timestamp],
            ])}
          `,
          ctaLabel: "Admin Nutzer öffnen / View Users",
          ctaUrl: `${SITE_URL}/admin/users`,
        }),
      });

      logger.info(`Signup Trigger: emails queued for ${userId}`);
    } catch (error) {
      logger.error("Signup Trigger error:", error);
    }
  }
);

/**
 * Trigger: Contact form confirmation to user + Admin alert
 */
export const onContactSubmissionEmail = onDocumentCreated(
  { document: "contactSubmissions/{submissionId}", region: "nam5" },
  async (event) => {
    const snap = event.data;
    if (!snap) return;

    const submission = snap.data();
    const submissionId = event.params.submissionId;
    if (!isValidEmail(submission?.email)) return;

    const userEmail = normalizeEmail(submission.email);
    const userName = sanitizeHeaderText(submission.name || "Visitor", 150);
    const subject = sanitizeHeaderText(submission.subject || "Contact Request", 200);
    const message = String(submission.message || "").slice(0, 10000);
    const timestamp = formatBerlinTimestamp();

    try {
      await enqueueMailOnce(`contact_user_${submissionId}`, {
        to: userEmail,
        eventType: "contact_confirmation",
        subject: "Nachricht erhalten / Message Received - Nejat Pro",
        text: `Assalamu Alaikum ${userName},\n\nvielen Dank für deine Nachricht. Wir melden uns bald.\nThank you for contacting Nejat Pro. We will respond shortly.\n\n${subject}`,
        html: renderBrandedEmailHtml({
          title: "Nachricht erhalten / Message Received",
          subtitle: "Vielen Dank für deine Kontaktaufnahme",
          bodyHtml: `
            <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(userName)},</strong></p>
            <p>vielen Dank für deine Nachricht an Nejat Pro. Wir haben dein Anliegen erhalten und melden uns bald bei dir.</p>
            <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
            <p>Thank you for contacting Nejat Pro. We have received your message and will respond shortly.</p>
            <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_GOLD}; padding: 12px 16px; white-space: pre-wrap; font-size: 13px;">${escapeHtml(message)}</div>
          `,
        }),
      });

      const adminRecipients = await resolveAdminEmails();
      await enqueueMailOnce(`contact_admin_${submissionId}`, {
        to: adminRecipients,
        replyTo: userEmail,
        eventType: "admin_contact_submission",
        subject: `[Nejat Pro Kontakt] ${subject}`,
        text: `Contact from ${userName} (${userEmail})\nSubject: ${subject}\nTime: ${timestamp}\n\n${message}`,
        html: renderBrandedEmailHtml({
          title: "Neue Kontaktanfrage / New Contact Submission",
          subtitle: subject,
          bodyHtml: `
            ${renderDetailTable([
              ["Name", userName],
              ["E-Mail / Email", userEmail],
              ["Betreff / Subject", subject],
              ["ID", submissionId],
              ["Zeitpunkt / Time", timestamp],
            ])}
            <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_EMERALD}; padding: 14px 16px; white-space: pre-wrap; font-size: 14px;">${escapeHtml(message)}</div>
          `,
          ctaLabel: "Im Admin öffnen / View in Admin",
          ctaUrl: `${SITE_URL}/admin/contact`,
        }),
      });
    } catch (error) {
      logger.error("Contact Trigger error:", error);
    }
  }
);

/**
 * Trigger: Ambassador application confirmation + Admin alert
 */
export const onAmbassadorApplicationEmail = onDocumentCreated(
  { document: "ambassadorApplications/{applicationId}", region: "nam5" },
  async (event) => {
    const snap = event.data;
    if (!snap) return;

    const app = snap.data();
    const applicationId = event.params.applicationId;
    if (!isValidEmail(app?.email)) return;

    const email = normalizeEmail(app.email);
    const fullName = sanitizeHeaderText(`${app.firstName || ""} ${app.lastName || ""}`.trim() || "Applicant", 160);
    const why = String(app.why || "").slice(0, 5000);
    const userId = String(app.userId || "");
    const timestamp = formatBerlinTimestamp();

    try {
      await enqueueMailOnce(`amb_app_user_${applicationId}`, {
        to: email,
        eventType: "ambassador_application",
        subject: "Botschafter-Bewerbung erhalten / Ambassador Application Received",
        text: `Assalamu Alaikum ${fullName},\n\nvielen Dank für deine Bewerbung als Nejat Pro Botschafter.\nThank you for applying to the Nejat Pro Ambassador Program.`,
        html: renderBrandedEmailHtml({
          title: "Botschafter-Bewerbung erhalten / Application Received",
          subtitle: "Nejat Pro Ambassador Program",
          bodyHtml: `
            <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(fullName)},</strong></p>
            <p>vielen Dank für deine Bewerbung als Nejat Pro Botschafter. Unser Team prüft deine Anfrage und meldet sich zeitnah bei dir.</p>
            <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
            <p>Thank you for applying to become a Nejat Pro Ambassador. Our team is reviewing your application.</p>
          `,
          ctaLabel: "Status ansehen / Check Status",
          ctaUrl: `${SITE_URL}/ambassador`,
        }),
      });

      const adminRecipients = await resolveAdminEmails();
      await enqueueMailOnce(`amb_app_admin_${applicationId}`, {
        to: adminRecipients,
        replyTo: email,
        eventType: "admin_ambassador_application",
        subject: `[Nejat Pro] Neue Botschafter-Bewerbung: ${fullName}`,
        text: `Ambassador application from ${fullName} (${email})\nUID: ${userId}\n\n${why}`,
        html: renderBrandedEmailHtml({
          title: "Neue Botschafter-Bewerbung / New Ambassador Application",
          subtitle: fullName,
          bodyHtml: `
            ${renderDetailTable([
              ["Name", fullName],
              ["E-Mail / Email", email],
              ["User ID", userId],
              ["ID", applicationId],
              ["Zeitpunkt / Time", timestamp],
            ])}
            <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_GOLD}; padding: 12px 16px; white-space: pre-wrap; font-size: 13px;">${escapeHtml(why)}</div>
          `,
          ctaLabel: "Bewerbungen prüfen / Review Applications",
          ctaUrl: `${SITE_URL}/admin/ambassadors`,
        }),
      });
    } catch (error) {
      logger.error("Ambassador Application Trigger error:", error);
    }
  }
);

/**
 * Trigger: Subscription activation or cancellation notifications to user + Admin
 */
export const onSubscriptionActivatedEmail = onDocumentWritten(
  { document: "users/{userId}/subscriptions/current", region: "nam5" },
  async (event) => {
    const change = event.data;
    if (!change) return;

    const newData = change.after.exists ? change.after.data() : null;
    const oldData = change.before.exists ? change.before.data() : null;
    if (!newData) return;

    const userId = event.params.userId;
    const planId = sanitizeHeaderText(newData.planId || "pro", 60);
    const periodMs = newData.current_period_end?.toMillis?.() || Date.now();
    const periodKey = sanitizeMailDocId(`${newData.stripeSubscriptionId || "sub"}_${Math.floor(periodMs / 1000)}`);

    const activated = newData.status === "active" && (!oldData || oldData.status !== "active");
    const scheduledCancel =
      newData.status === "active" &&
      Boolean(newData.cancelAtPeriodEnd) &&
      !Boolean(oldData?.cancelAtPeriodEnd);
    const ended =
      (newData.status === "canceled" || newData.status === "unpaid") &&
      oldData?.status !== newData.status;

    if (!activated && !scheduledCancel && !ended) return;

    try {
      const userDoc = await db.collection("users").doc(userId).get();
      const rawEmail = userDoc.data()?.email;
      if (!isValidEmail(rawEmail)) return;
      const email = normalizeEmail(rawEmail);
      const name = sanitizeHeaderText(userDoc.data()?.displayName || "Member", 120);
      const adminRecipients = await resolveAdminEmails();
      const timestamp = formatBerlinTimestamp();

      if (activated) {
        await enqueueMailOnce(`sub_act_user_${userId}_${periodKey}`, {
          to: email,
          eventType: "subscription_activated",
          subject: `Mabruk! Dein Nejat Pro (${planId}) Upgrade ist aktiv / Active`,
          text: `Mabruk ${name}! Dein Nejat Pro (${planId}) Plan ist aktiv. / Your Nejat Pro (${planId}) plan is now active.`,
          html: renderBrandedEmailHtml({
            title: "Mabruk! Dein Upgrade ist aktiv / Upgrade Active",
            subtitle: `Plan: ${planId}`,
            bodyHtml: `
              <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(name)},</strong></p>
              <p>dein Upgrade auf <strong>Nejat Pro (${escapeHtml(planId)})</strong> ist ab sofort aktiv. Du genießt nun alle Pro-Funktionen ohne Werbung.</p>
              <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
              <p>Your <strong>Nejat Pro (${escapeHtml(planId)})</strong> subscription is now active with full ad-free access.</p>
            `,
            ctaLabel: "Abonnement verwalten / Manage Plan",
            ctaUrl: `${SITE_URL}/profile`,
          }),
        });

        await enqueueMailOnce(`sub_act_admin_${userId}_${periodKey}`, {
          to: adminRecipients,
          eventType: "admin_subscription_activated",
          subject: `[Nejat Pro] Abo aktiviert / Activated: ${planId} (${email})`,
          text: `Subscription activated: ${name} (${email}) | Plan: ${planId} | UID: ${userId}`,
          html: renderBrandedEmailHtml({
            title: "Neues Abonnement / Subscription Activated",
            subtitle: planId,
            bodyHtml: renderDetailTable([
              ["Nutzer / User", name],
              ["E-Mail / Email", email],
              ["User ID", userId],
              ["Plan", planId],
              ["Zeitpunkt / Time", timestamp],
            ]),
          }),
        });
      } else {
        const immediate = ended;
        const cancelKey = `${periodKey}_${immediate ? "ended" : "scheduled"}`;
        await enqueueMailOnce(`sub_can_user_${userId}_${cancelKey}`, {
          to: email,
          eventType: "subscription_canceled",
          subject: "Abonnement-Update / Subscription Canceled - Nejat Pro",
          text: immediate
            ? `Dein Nejat Pro Abo (${planId}) wurde beendet.`
            : `Dein Nejat Pro Abo (${planId}) läuft zum Ende des Zeitraums aus.`,
          html: renderBrandedEmailHtml({
            title: "Abonnement gekündigt / Subscription Canceled",
            subtitle: `Plan: ${planId}`,
            bodyHtml: `
              <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(name)},</strong></p>
              <p>${immediate ? `dein Nejat Pro Abonnement (${escapeHtml(planId)}) wurde beendet.` : `deine Kündigung wurde vorgemerkt. Dein Plan (${escapeHtml(planId)}) bleibt bis zum Ende des aktuellen Zeitraums aktiv.`}</p>
            `,
            ctaLabel: "Profil öffnen / Open Profile",
            ctaUrl: `${SITE_URL}/profile`,
          }),
        });

        await enqueueMailOnce(`sub_can_admin_${userId}_${cancelKey}`, {
          to: adminRecipients,
          eventType: "admin_subscription_canceled",
          subject: `[Nejat Pro] Abo gekündigt / Canceled: ${planId} (${email})`,
          text: `Subscription canceled: ${name} (${email}) | Plan: ${planId} | Immediate: ${immediate}`,
          html: renderBrandedEmailHtml({
            title: "Abonnement gekündigt / Subscription Canceled",
            subtitle: planId,
            bodyHtml: renderDetailTable([
              ["Nutzer / User", name],
              ["E-Mail / Email", email],
              ["User ID", userId],
              ["Plan", planId],
              ["Sofort / Immediate", immediate ? "Ja / Yes" : "Nein / Period end"],
              ["Zeitpunkt / Time", timestamp],
            ]),
          }),
        });
      }
    } catch (error) {
      logger.error("Subscription Trigger error:", error);
    }
  }
);
