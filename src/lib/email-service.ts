import crypto from 'crypto';
import { Timestamp } from 'firebase-admin/firestore';
import { getAdminFirestore } from './firebase-admin';

export const OFFICIAL_EMAIL = 'contact@nejatpro.com';
export const DEFAULT_FROM = `Nejat Pro <${OFFICIAL_EMAIL}>`;
export const MAIL_COLLECTION = 'mail';
export const SITE_URL = 'https://www.nejatpro.com';
const BOOTSTRAPPED_ADMIN_EMAIL = 'omerawel7@gmail.com';

const BRAND_EMERALD = '#064E2B';
const BRAND_GOLD = '#D89E28';
const BRAND_TEXT = '#1F2937';
const BRAND_MUTED = '#6B7280';
const BRAND_BG = '#F4F7F5';

export type SupportedEmailLang = 'de' | 'en';

export interface MailMessagePayload {
  subject: string;
  text: string;
  html: string;
}

export interface QueuedMailResult {
  docId: string;
  created: boolean;
}

export interface AdminEmailResolution {
  officialEmail: string;
  adminCollectionEmails: string[];
  recipients: string[];
  usedFallbackAdmin: boolean;
}

export function normalizeLang(raw?: unknown): SupportedEmailLang {
  return raw === 'de' ? 'de' : 'en';
}

export function escapeHtml(value: unknown): string {
  const str = value == null ? '' : String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHeaderText(value: unknown, maxLen = 180): string {
  const str = value == null ? '' : String(value);
  return str.replace(/[\r\n\0-\x1f\x7f]+/g, ' ').trim().slice(0, maxLen);
}

export function isValidEmail(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  if (/[\r\n\s]/.test(trimmed)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function sanitizeMailDocId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').replace(/_+/g, '_');
  return cleaned.slice(0, 120) || `mail_${Date.now()}`;
}

function formatBerlinTimestamp(): string {
  try {
    return new Date().toLocaleString('de-DE', {
      timeZone: 'Europe/Berlin',
      dateStyle: 'medium',
      timeStyle: 'short',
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
      ? `
      <div style="margin: 24px 0 8px;">
        <a href="${escapeHtml(opts.ctaUrl)}"
           style="display: inline-block; background-color: ${BRAND_EMERALD}; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 8px; border: 1px solid ${BRAND_GOLD};">
          ${escapeHtml(opts.ctaLabel)}
        </a>
      </div>`
      : '';

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(opts.title)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${BRAND_BG}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${BRAND_TEXT};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: ${BRAND_BG}; padding: 24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #E5E7EB;">
          <tr>
            <td style="background-color: ${BRAND_EMERALD}; padding: 24px 28px; border-bottom: 4px solid ${BRAND_GOLD};">
              <div style="color: ${BRAND_GOLD}; font-size: 12px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;">Nejat Pro</div>
              <h1 style="margin: 6px 0 0; color: #ffffff; font-size: 22px; line-height: 1.3; font-weight: 700;">${escapeHtml(opts.title)}</h1>
              ${opts.subtitle ? `<p style="margin: 6px 0 0; color: #D1FAE5; font-size: 13px;">${escapeHtml(opts.subtitle)}</p>` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding: 28px; font-size: 15px; line-height: 1.6; color: ${BRAND_TEXT};">
              ${opts.bodyHtml}
              ${ctaBlock}
            </td>
          </tr>
          <tr>
            <td style="background-color: #F9FAFB; padding: 18px 28px; border-top: 1px solid #E5E7EB; font-size: 12px; color: ${BRAND_MUTED}; line-height: 1.5;">
              <div><strong>Nejat Pro</strong> · <a href="${SITE_URL}" style="color: ${BRAND_EMERALD}; text-decoration: none;">www.nejatpro.com</a></div>
              <div>Kontakt / Contact: <a href="mailto:${OFFICIAL_EMAIL}" style="color: ${BRAND_EMERALD}; text-decoration: none;">${OFFICIAL_EMAIL}</a></div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function renderDetailTable(rows: Array<[string, string]>): string {
  const trs = rows
    .map(
      ([label, value]) => `
      <tr>
        <td style="padding: 8px 10px; border-bottom: 1px solid #E5E7EB; font-weight: 600; color: ${BRAND_EMERALD}; width: 36%; vertical-align: top; font-size: 13px;">${escapeHtml(label)}</td>
        <td style="padding: 8px 10px; border-bottom: 1px solid #E5E7EB; color: ${BRAND_TEXT}; word-break: break-word; font-size: 13px;">${escapeHtml(value)}</td>
      </tr>`
    )
    .join('');

  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 16px 0; border: 1px solid #E5E7EB; border-radius: 8px; overflow: hidden;">${trs}</table>`;
}

/**
 * Resolves admin notification recipients from Firestore `users` docs where `isAdmin == true`.
 * Always includes `contact@nejatpro.com`. If no admin doc in Firestore contains a valid email,
 * falls back to including the bootstrapped admin email so alerts are never silently dropped.
 */
export async function resolveAdminEmailConfig(): Promise<AdminEmailResolution> {
  const adminCollectionEmails: string[] = [];
  const seen = new Set<string>();

  try {
    const db = getAdminFirestore();
    const snap = await db.collection('users').where('isAdmin', '==', true).get();
    for (const docSnap of snap.docs) {
      const email = docSnap.data()?.email;
      if (isValidEmail(email)) {
        const normalized = normalizeEmail(email);
        if (!seen.has(normalized)) {
          seen.add(normalized);
          adminCollectionEmails.push(normalized);
        }
      }
    }
  } catch (err) {
    console.warn(
      'resolveAdminEmailConfig: failed to query users with isAdmin==true:',
      err instanceof Error ? err.message : err
    );
  }

  const recipientSet = new Set<string>([OFFICIAL_EMAIL]);
  for (const email of adminCollectionEmails) {
    recipientSet.add(email);
  }

  let usedFallbackAdmin = false;
  if (adminCollectionEmails.length === 0) {
    recipientSet.add(BOOTSTRAPPED_ADMIN_EMAIL);
    usedFallbackAdmin = true;
  }

  return {
    officialEmail: OFFICIAL_EMAIL,
    adminCollectionEmails,
    recipients: Array.from(recipientSet),
    usedFallbackAdmin,
  };
}

function isAlreadyExistsError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: unknown }).code;
  const msg = String((err as { message?: unknown }).message || '');
  return (
    code === 6 ||
    code === 'already-exists' ||
    msg.includes('ALREADY_EXISTS') ||
    msg.includes('already exists')
  );
}

/**
 * Idempotently creates a document in `mail/{docId}` using `.create()`.
 * If another trigger (e.g., Cloud Function or retry) already queued the same docId,
 * skips cleanly without sending a duplicate email.
 */
export async function enqueueMailOnce(
  rawDocId: string,
  opts: {
    to: string | string[];
    message: MailMessagePayload;
    replyTo?: string;
    eventType: string;
    meta?: Record<string, string | number | boolean | null>;
  }
): Promise<QueuedMailResult> {
  const docId = sanitizeMailDocId(rawDocId);
  const recipients = Array.isArray(opts.to)
    ? Array.from(new Set(opts.to.filter(isValidEmail).map(normalizeEmail)))
    : isValidEmail(opts.to)
    ? [normalizeEmail(opts.to)]
    : [];

  if (recipients.length === 0) {
    throw new Error('No valid recipient email address provided.');
  }

  const payload: Record<string, unknown> = {
    to: recipients.length === 1 ? recipients[0] : recipients,
    from: DEFAULT_FROM,
    replyTo: opts.replyTo && isValidEmail(opts.replyTo) ? normalizeEmail(opts.replyTo) : OFFICIAL_EMAIL,
    message: {
      subject: sanitizeHeaderText(opts.message.subject, 200),
      text: String(opts.message.text || '').slice(0, 20000),
      html: String(opts.message.html || '').slice(0, 50000),
    },
    eventType: sanitizeHeaderText(opts.eventType, 60),
    createdAt: Timestamp.now(),
  };

  if (opts.meta) {
    payload.meta = opts.meta;
  }

  const db = getAdminFirestore();
  try {
    await db.collection(MAIL_COLLECTION).doc(docId).create(payload);
    return { docId, created: true };
  } catch (err) {
    if (isAlreadyExistsError(err)) {
      return { docId, created: false };
    }
    throw err;
  }
}

function resolveUserDisplayName(name?: string | null, lang: SupportedEmailLang = 'en'): string {
  const cleaned = sanitizeHeaderText(name, 120);
  if (cleaned) return cleaned;
  return lang === 'de' ? 'liebes Mitglied' : 'valued member';
}

export async function sendSignupEmails(params: {
  userId: string;
  email: string;
  displayName?: string | null;
  provider?: string | null;
  country?: string | null;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const lang = normalizeLang(params.language);
  const safeName = resolveUserDisplayName(params.displayName, lang);
  const safeProvider = sanitizeHeaderText(params.provider || 'Email/Password', 60);
  const safeCountry = sanitizeHeaderText(params.country || '—', 80);
  const safeEmail = normalizeEmail(params.email);

  const userHtml = renderBrandedEmailHtml({
    title: 'Willkommen bei Nejat Pro / Welcome to Nejat Pro',
    subtitle: 'Assalamu Alaikum & Schön, dass du da bist',
    bodyHtml: `
      <p style="margin-top: 0;"><strong>Assalamu Alaikum, ${escapeHtml(safeName)}!</strong></p>
      <p>Vielen Dank für deine Registrierung bei <strong>Nejat Pro</strong> – deinem digitalen Begleiter für den islamischen Alltag.</p>
      <p>Entdecke ab sofort den vollständigen Koran, tägliche Gebetszeiten, den Qibla-Kompass, Hadithe, den Zakat-Rechner und unsere aktuellen Wissensartikel.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 22px 0;" />
      <p><strong>Assalamu Alaikum, ${escapeHtml(safeName)}!</strong></p>
      <p>Thank you for creating your account on <strong>Nejat Pro</strong>, your bilingual companion for everyday Islamic worship and study.</p>
      <p>Start exploring the Holy Quran, prayer times, Qibla compass, daily Hadiths, Zakat calculator, and our editorial articles.</p>
      <p style="font-size: 13px; color: ${BRAND_MUTED};">Bei Fragen erreichst du uns jederzeit unter <a href="mailto:${OFFICIAL_EMAIL}" style="color: ${BRAND_EMERALD};">${OFFICIAL_EMAIL}</a>.</p>
    `,
    ctaLabel: lang === 'de' ? 'Nejat Pro öffnen / Open Nejat Pro' : 'Open Nejat Pro / Nejat Pro öffnen',
    ctaUrl: SITE_URL,
  });

  const userText = [
    `Assalamu Alaikum ${safeName}!`,
    '',
    'Vielen Dank für deine Registrierung bei Nejat Pro.',
    `Entdecke Koran, Gebetszeiten, Qibla-Kompass, Hadithe und mehr unter ${SITE_URL}.`,
    '',
    '---',
    '',
    `Thank you for joining Nejat Pro, ${safeName}!`,
    `Explore the Quran, Prayer Times, Qibla Compass, Hadiths, and more at ${SITE_URL}.`,
    '',
    `Support: ${OFFICIAL_EMAIL}`,
  ].join('\n');

  const userMail = await enqueueMailOnce(`welcome_user_${params.userId}`, {
    to: safeEmail,
    eventType: 'signup_welcome',
    message: {
      subject: 'Willkommen bei Nejat Pro / Welcome to Nejat Pro',
      text: userText,
      html: userHtml,
    },
    meta: { userId: params.userId, provider: safeProvider },
  });

  const adminConfig = await resolveAdminEmailConfig();
  const timestamp = formatBerlinTimestamp();

  const adminHtml = renderBrandedEmailHtml({
    title: 'Neue Registrierung / New User Signup',
    subtitle: 'Nejat Pro Admin Notification',
    bodyHtml: `
      <p style="margin-top: 0;">Ein neuer Benutzer hat sich auf <strong>Nejat Pro</strong> registriert / A new user has signed up on <strong>Nejat Pro</strong>.</p>
      ${renderDetailTable([
        ['Name', safeName],
        ['E-Mail / Email', safeEmail],
        ['Provider', safeProvider],
        ['Land / Country', safeCountry],
        ['User ID', params.userId],
        ['Zeitpunkt / Time', timestamp],
      ])}
    `,
    ctaLabel: 'Nutzer im Admin öffnen / Open Admin Users',
    ctaUrl: `${SITE_URL}/admin/users`,
  });

  const adminText = [
    'Neue Registrierung / New User Signup on Nejat Pro',
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Provider: ${safeProvider}`,
    `Country: ${safeCountry}`,
    `User ID: ${params.userId}`,
    `Time: ${timestamp}`,
  ].join('\n');

  const adminMail = await enqueueMailOnce(`admin_new_user_${params.userId}`, {
    to: adminConfig.recipients,
    replyTo: safeEmail,
    eventType: 'admin_new_user',
    message: {
      subject: `[Nejat Pro] Neuer Nutzer / New User: ${safeName}`,
      text: adminText,
      html: adminHtml,
    },
    meta: { userId: params.userId, provider: safeProvider },
  });

  return { userMail, adminMail };
}

export async function sendContactEmails(params: {
  submissionId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const safeName = sanitizeHeaderText(params.name, 150) || 'Visitor';
  const safeEmail = normalizeEmail(params.email);
  const safeSubject = sanitizeHeaderText(params.subject, 200) || 'Contact Request';
  const safeMessage = String(params.message || '').slice(0, 10000);
  const timestamp = formatBerlinTimestamp();

  const userHtml = renderBrandedEmailHtml({
    title: 'Nachricht erhalten / Message Received',
    subtitle: 'Vielen Dank für deine Kontaktaufnahme',
    bodyHtml: `
      <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(safeName)},</strong></p>
      <p>vielen Dank für deine Nachricht an Nejat Pro. Wir haben dein Anliegen erhalten und melden uns so schnell wie möglich bei dir.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
      <p>Thank you for contacting Nejat Pro. We have received your message and will reply shortly.</p>
      ${renderDetailTable([
        ['Betreff / Subject', safeSubject],
        ['Datum / Date', timestamp],
      ])}
      <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_GOLD}; padding: 12px 16px; border-radius: 4px; white-space: pre-wrap; font-size: 13px; color: ${BRAND_TEXT};">${escapeHtml(safeMessage)}</div>
    `,
    ctaLabel: 'Zu Nejat Pro / Visit Nejat Pro',
    ctaUrl: SITE_URL,
  });

  const userText = [
    `Assalamu Alaikum ${safeName},`,
    '',
    'vielen Dank für deine Nachricht an Nejat Pro. Wir haben dein Anliegen erhalten und melden uns bald.',
    'Thank you for reaching out to Nejat Pro. We have received your message and will respond shortly.',
    '',
    `Betreff / Subject: ${safeSubject}`,
    `Nachricht / Message:\n${safeMessage}`,
  ].join('\n');

  const userMail = await enqueueMailOnce(`contact_user_${params.submissionId}`, {
    to: safeEmail,
    eventType: 'contact_confirmation',
    message: {
      subject: 'Nachricht erhalten / Message Received - Nejat Pro',
      text: userText,
      html: userHtml,
    },
    meta: { submissionId: params.submissionId },
  });

  const adminConfig = await resolveAdminEmailConfig();

  const adminHtml = renderBrandedEmailHtml({
    title: 'Neue Kontaktanfrage / New Contact Submission',
    subtitle: safeSubject,
    bodyHtml: `
      <p style="margin-top: 0;">Eine neue Nachricht wurde über das Kontaktformular gesendet / A new contact form message arrived.</p>
      ${renderDetailTable([
        ['Name', safeName],
        ['E-Mail / Email', safeEmail],
        ['Betreff / Subject', safeSubject],
        ['ID', params.submissionId],
        ['Zeitpunkt / Time', timestamp],
      ])}
      <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_EMERALD}; padding: 14px 16px; border-radius: 4px; white-space: pre-wrap; font-size: 14px;">${escapeHtml(safeMessage)}</div>
    `,
    ctaLabel: 'Im Admin öffnen / View in Admin',
    ctaUrl: `${SITE_URL}/admin/contact`,
  });

  const adminText = [
    'Neue Kontaktanfrage / New Contact Submission',
    `Name: ${safeName}`,
    `Email: ${safeEmail}`,
    `Subject: ${safeSubject}`,
    `ID: ${params.submissionId}`,
    `Time: ${timestamp}`,
    '',
    safeMessage,
  ].join('\n');

  const adminMail = await enqueueMailOnce(`contact_admin_${params.submissionId}`, {
    to: adminConfig.recipients,
    replyTo: safeEmail,
    eventType: 'admin_contact_submission',
    message: {
      subject: `[Nejat Pro Kontakt] ${safeSubject}`,
      text: adminText,
      html: adminHtml,
    },
    meta: { submissionId: params.submissionId },
  });

  return { userMail, adminMail };
}

export async function sendAmbassadorApplicationEmails(params: {
  applicationId: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  why: string;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const fullName = sanitizeHeaderText(`${params.firstName} ${params.lastName}`.trim(), 160) || 'Applicant';
  const safeEmail = normalizeEmail(params.email);
  const safeWhy = String(params.why || '').slice(0, 5000);
  const timestamp = formatBerlinTimestamp();

  const userHtml = renderBrandedEmailHtml({
    title: 'Botschafter-Bewerbung erhalten / Application Received',
    subtitle: 'Nejat Pro Ambassador Program',
    bodyHtml: `
      <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(fullName)},</strong></p>
      <p>vielen Dank für deine Bewerbung als Nejat Pro Botschafter. Unser Team prüft deine Anfrage und meldet sich zeitnah bei dir.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
      <p>Thank you for applying to become a Nejat Pro Ambassador. Our team is reviewing your application and will notify you once a decision is made.</p>
      ${renderDetailTable([
        ['Status', 'Eingegangen / Pending'],
        ['Datum / Date', timestamp],
      ])}
    `,
    ctaLabel: 'Status ansehen / Check Status',
    ctaUrl: `${SITE_URL}/ambassador`,
  });

  const userText = [
    `Assalamu Alaikum ${fullName},`,
    '',
    'vielen Dank für deine Bewerbung als Nejat Pro Botschafter. Wir prüfen deine Anfrage und melden uns bald.',
    'Thank you for applying to the Nejat Pro Ambassador Program. Our team will review your application and get back to you soon.',
  ].join('\n');

  const userMail = await enqueueMailOnce(`amb_app_user_${params.applicationId}`, {
    to: safeEmail,
    eventType: 'ambassador_application',
    message: {
      subject: 'Botschafter-Bewerbung erhalten / Ambassador Application Received',
      text: userText,
      html: userHtml,
    },
    meta: { applicationId: params.applicationId, userId: params.userId },
  });

  const adminConfig = await resolveAdminEmailConfig();

  const adminHtml = renderBrandedEmailHtml({
    title: 'Neue Botschafter-Bewerbung / New Ambassador Application',
    subtitle: fullName,
    bodyHtml: `
      <p style="margin-top: 0;">Eine neue Botschafter-Bewerbung ist eingegangen / A new ambassador application was submitted.</p>
      ${renderDetailTable([
        ['Name', fullName],
        ['E-Mail / Email', safeEmail],
        ['User ID', params.userId],
        ['Application ID', params.applicationId],
        ['Zeitpunkt / Time', timestamp],
      ])}
      <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_GOLD}; padding: 12px 16px; border-radius: 4px; white-space: pre-wrap; font-size: 13px;">${escapeHtml(safeWhy)}</div>
    `,
    ctaLabel: 'Bewerbungen prüfen / Review Applications',
    ctaUrl: `${SITE_URL}/admin/ambassadors`,
  });

  const adminText = [
    'Neue Botschafter-Bewerbung / New Ambassador Application',
    `Name: ${fullName}`,
    `Email: ${safeEmail}`,
    `User ID: ${params.userId}`,
    `Application ID: ${params.applicationId}`,
    '',
    safeWhy,
  ].join('\n');

  const adminMail = await enqueueMailOnce(`amb_app_admin_${params.applicationId}`, {
    to: adminConfig.recipients,
    replyTo: safeEmail,
    eventType: 'admin_ambassador_application',
    message: {
      subject: `[Nejat Pro] Neue Botschafter-Bewerbung: ${fullName}`,
      text: adminText,
      html: adminHtml,
    },
    meta: { applicationId: params.applicationId, userId: params.userId },
  });

  return { userMail, adminMail };
}

export async function sendAmbassadorDecisionEmails(params: {
  applicationId: string;
  email: string;
  name: string;
  status: 'approved' | 'rejected';
  referralCode?: string | null;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const safeName = sanitizeHeaderText(params.name, 160) || 'Applicant';
  const safeEmail = normalizeEmail(params.email);
  const safeCode = sanitizeHeaderText(params.referralCode || '', 80);
  const isApproved = params.status === 'approved';
  const timestamp = formatBerlinTimestamp();

  const userHtml = renderBrandedEmailHtml({
    title: isApproved
      ? 'Mabruk! Bewerbung genehmigt / Application Approved'
      : 'Update zu deiner Bewerbung / Application Update',
    subtitle: 'Nejat Pro Ambassador Program',
    bodyHtml: isApproved
      ? `
        <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(safeName)},</strong></p>
        <p>herzlich willkommen im Team! Deine Bewerbung als <strong>Nejat Pro Botschafter</strong> wurde genehmigt.</p>
        ${safeCode ? `<p>Dein persönlicher Empfehlungscode / Your referral code: <strong style="color: ${BRAND_EMERALD}; font-size: 16px;">${escapeHtml(safeCode)}</strong></p>` : ''}
        <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
        <p>Congratulations! Your application to become a <strong>Nejat Pro Ambassador</strong> has been approved.</p>
      `
      : `
        <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(safeName)},</strong></p>
        <p>vielen Dank für dein Interesse an Nejat Pro. Leider können wir deine Bewerbung als Botschafter aktuell nicht annehmen.</p>
        <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
        <p>Thank you for your interest in Nejat Pro. Unfortunately, we are unable to approve your ambassador application at this time.</p>
      `,
    ctaLabel: isApproved ? 'Zum Profil / Open Profile' : 'Zu Nejat Pro / Visit Nejat Pro',
    ctaUrl: isApproved ? `${SITE_URL}/profile#ambassador` : SITE_URL,
  });

  const userText = isApproved
    ? `Mabruk ${safeName}! Deine Nejat Pro Botschafter-Bewerbung wurde genehmigt.${safeCode ? ` Code: ${safeCode}` : ''}\nCongratulations! Your Nejat Pro Ambassador application has been approved.`
    : `Hallo ${safeName}, leider können wir deine Nejat Pro Botschafter-Bewerbung aktuell nicht annehmen.\nThank you for applying; we are unable to approve your application at this time.`;

  const userMail = await enqueueMailOnce(`amb_dec_user_${params.applicationId}_${params.status}`, {
    to: safeEmail,
    eventType: `ambassador_${params.status}`,
    message: {
      subject: isApproved
        ? 'Mabruk! Botschafter-Bewerbung genehmigt / Approved - Nejat Pro'
        : 'Update zu deiner Botschafter-Bewerbung / Application Update - Nejat Pro',
      text: userText,
      html: userHtml,
    },
    meta: { applicationId: params.applicationId, status: params.status },
  });

  const adminConfig = await resolveAdminEmailConfig();

  const adminHtml = renderBrandedEmailHtml({
    title: `Botschafter ${isApproved ? 'genehmigt' : 'abgelehnt'} / Ambassador ${params.status}`,
    subtitle: safeName,
    bodyHtml: renderDetailTable([
      ['Name', safeName],
      ['E-Mail / Email', safeEmail],
      ['Status', params.status],
      ['Referral Code', safeCode || '—'],
      ['Zeitpunkt / Time', timestamp],
    ]),
  });

  const adminMail = await enqueueMailOnce(`amb_dec_admin_${params.applicationId}_${params.status}`, {
    to: adminConfig.recipients,
    eventType: `admin_ambassador_${params.status}`,
    message: {
      subject: `[Nejat Pro] Botschafter ${params.status}: ${safeName}`,
      text: `Ambassador ${params.status}: ${safeName} (${safeEmail})${safeCode ? ` | Code: ${safeCode}` : ''}`,
      html: adminHtml,
    },
    meta: { applicationId: params.applicationId, status: params.status },
  });

  return { userMail, adminMail };
}

export async function sendSubscriptionActivatedEmails(params: {
  userId: string;
  email: string;
  name?: string | null;
  planId: string;
  interval?: string | null;
  periodKey: string;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const safeName = resolveUserDisplayName(params.name, normalizeLang(params.language));
  const safeEmail = normalizeEmail(params.email);
  const safePlan = sanitizeHeaderText(params.planId || 'pro', 60);
  const safeInterval = sanitizeHeaderText(params.interval || 'month', 20);
  const timestamp = formatBerlinTimestamp();

  const userHtml = renderBrandedEmailHtml({
    title: 'Mabruk! Dein Upgrade ist aktiv / Upgrade Active',
    subtitle: `Plan: ${safePlan}`,
    bodyHtml: `
      <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(safeName)},</strong></p>
      <p>vielen Dank für deine Unterstützung! Dein Upgrade auf <strong>Nejat Pro (${escapeHtml(safePlan)})</strong> ist ab sofort aktiv. Du genießt nun vollen Zugriff auf alle Pro-Funktionen und ein werbefreies Erlebnis.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
      <p>Thank you for supporting Nejat Pro! Your <strong>${escapeHtml(safePlan)}</strong> subscription is now active with full access to all Pro features and an ad-free experience.</p>
      ${renderDetailTable([
        ['Plan', safePlan],
        ['Intervall / Interval', safeInterval],
        ['Status', 'Aktiv / Active'],
        ['Datum / Date', timestamp],
      ])}
    `,
    ctaLabel: 'Abonnement verwalten / Manage Plan',
    ctaUrl: `${SITE_URL}/profile`,
  });

  const userText = [
    `Mabruk ${safeName}!`,
    `Dein Nejat Pro Upgrade (${safePlan}, ${safeInterval}) ist aktiv.`,
    `Your Nejat Pro upgrade (${safePlan}, ${safeInterval}) is now active.`,
    `Manage: ${SITE_URL}/profile`,
  ].join('\n');

  const userMail = await enqueueMailOnce(`sub_act_user_${params.userId}_${params.periodKey}`, {
    to: safeEmail,
    eventType: 'subscription_activated',
    message: {
      subject: `Mabruk! Dein Nejat Pro (${safePlan}) Upgrade ist aktiv / Active`,
      text: userText,
      html: userHtml,
    },
    meta: { userId: params.userId, planId: safePlan },
  });

  const adminConfig = await resolveAdminEmailConfig();

  const adminHtml = renderBrandedEmailHtml({
    title: 'Neues Abonnement / Subscription Activated',
    subtitle: `${safePlan} (${safeInterval})`,
    bodyHtml: renderDetailTable([
      ['Nutzer / User', safeName],
      ['E-Mail / Email', safeEmail],
      ['User ID', params.userId],
      ['Plan', safePlan],
      ['Intervall / Interval', safeInterval],
      ['Zeitpunkt / Time', timestamp],
    ]),
    ctaLabel: 'Nutzer öffnen / View Users',
    ctaUrl: `${SITE_URL}/admin/users`,
  });

  const adminMail = await enqueueMailOnce(`sub_act_admin_${params.userId}_${params.periodKey}`, {
    to: adminConfig.recipients,
    eventType: 'admin_subscription_activated',
    message: {
      subject: `[Nejat Pro] Abo aktiviert / Activated: ${safePlan} (${safeEmail})`,
      text: `Subscription activated: ${safeName} (${safeEmail}) | Plan: ${safePlan} (${safeInterval}) | UID: ${params.userId}`,
      html: adminHtml,
    },
    meta: { userId: params.userId, planId: safePlan },
  });

  return { userMail, adminMail };
}

export async function sendSubscriptionCanceledEmails(params: {
  userId: string;
  email: string;
  name?: string | null;
  planId: string;
  periodKey: string;
  immediate?: boolean;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const safeName = resolveUserDisplayName(params.name, normalizeLang(params.language));
  const safeEmail = normalizeEmail(params.email);
  const safePlan = sanitizeHeaderText(params.planId || 'pro', 60);
  const timestamp = formatBerlinTimestamp();

  const userHtml = renderBrandedEmailHtml({
    title: 'Abonnement gekündigt / Subscription Canceled',
    subtitle: `Plan: ${safePlan}`,
    bodyHtml: `
      <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(safeName)},</strong></p>
      <p>${
        params.immediate
          ? `dein Nejat Pro Abonnement (${escapeHtml(safePlan)}) wurde beendet.`
          : `deine Kündigung wurde vorgemerkt. Dein Plan (${escapeHtml(safePlan)}) bleibt bis zum Ende des aktuellen Abrechnungszeitraums aktiv.`
      }</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
      <p>${
        params.immediate
          ? `Your Nejat Pro subscription (${escapeHtml(safePlan)}) has ended.`
          : `Your cancellation has been scheduled. Your ${escapeHtml(safePlan)} plan remains active until the end of your current billing period.`
      }</p>
      <p style="font-size: 13px; color: ${BRAND_MUTED};">Bei Fragen antworte einfach an <a href="mailto:${OFFICIAL_EMAIL}" style="color: ${BRAND_EMERALD};">${OFFICIAL_EMAIL}</a>.</p>
    `,
    ctaLabel: 'Profil öffnen / Open Profile',
    ctaUrl: `${SITE_URL}/profile`,
  });

  const userMail = await enqueueMailOnce(`sub_can_user_${params.userId}_${params.periodKey}`, {
    to: safeEmail,
    eventType: 'subscription_canceled',
    message: {
      subject: 'Abonnement-Update / Subscription Canceled - Nejat Pro',
      text: params.immediate
        ? `Dein Nejat Pro Abo (${safePlan}) wurde beendet. / Your Nejat Pro subscription (${safePlan}) has ended.`
        : `Dein Nejat Pro Abo (${safePlan}) läuft zum Periodenende aus. / Your Nejat Pro subscription (${safePlan}) will end at period end.`,
      html: userHtml,
    },
    meta: { userId: params.userId, planId: safePlan, immediate: Boolean(params.immediate) },
  });

  const adminConfig = await resolveAdminEmailConfig();

  const adminHtml = renderBrandedEmailHtml({
    title: 'Abonnement gekündigt / Subscription Canceled',
    subtitle: `${safePlan} (${params.immediate ? 'sofort / ended' : 'zum Periodenende / scheduled'})`,
    bodyHtml: renderDetailTable([
      ['Nutzer / User', safeName],
      ['E-Mail / Email', safeEmail],
      ['User ID', params.userId],
      ['Plan', safePlan],
      ['Art / Type', params.immediate ? 'Sofort beendet / Ended' : 'Zum Periodenende / Period end'],
      ['Zeitpunkt / Time', timestamp],
    ]),
  });

  const adminMail = await enqueueMailOnce(`sub_can_admin_${params.userId}_${params.periodKey}`, {
    to: adminConfig.recipients,
    eventType: 'admin_subscription_canceled',
    message: {
      subject: `[Nejat Pro] Abo gekündigt / Canceled: ${safePlan} (${safeEmail})`,
      text: `Subscription canceled: ${safeName} (${safeEmail}) | Plan: ${safePlan} | Immediate: ${Boolean(params.immediate)}`,
      html: adminHtml,
    },
    meta: { userId: params.userId, planId: safePlan, immediate: Boolean(params.immediate) },
  });

  return { userMail, adminMail };
}

export async function sendPaymentFailedEmails(params: {
  userId: string;
  email: string;
  name?: string | null;
  planId: string;
  invoiceId: string;
  language?: SupportedEmailLang;
}): Promise<{ userMail: QueuedMailResult; adminMail: QueuedMailResult }> {
  const safeName = resolveUserDisplayName(params.name, normalizeLang(params.language));
  const safeEmail = normalizeEmail(params.email);
  const safePlan = sanitizeHeaderText(params.planId || 'pro', 60);
  const timestamp = formatBerlinTimestamp();

  const userHtml = renderBrandedEmailHtml({
    title: 'Zahlung fehlgeschlagen / Payment Failed',
    subtitle: `Plan: ${safePlan}`,
    bodyHtml: `
      <p style="margin-top: 0;"><strong>Assalamu Alaikum ${escapeHtml(safeName)},</strong></p>
      <p>die letzte Zahlung für dein <strong>Nejat Pro (${escapeHtml(safePlan)})</strong> Abonnement konnte leider nicht verarbeitet werden. Bitte aktualisiere deine Zahlungsmethode in deinem Profil.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;" />
      <p>We were unable to process the latest payment for your <strong>Nejat Pro (${escapeHtml(safePlan)})</strong> subscription. Please update your payment method in your profile settings.</p>
    `,
    ctaLabel: 'Zahlungsmethode prüfen / Update Billing',
    ctaUrl: `${SITE_URL}/profile`,
  });

  const userMail = await enqueueMailOnce(`pay_fail_user_${params.userId}_${params.invoiceId}`, {
    to: safeEmail,
    eventType: 'payment_failed',
    message: {
      subject: 'Zahlung fehlgeschlagen / Payment Failed - Nejat Pro',
      text: `Zahlung für Nejat Pro (${safePlan}) fehlgeschlagen. Bitte aktualisiere deine Zahlungsmethode unter ${SITE_URL}/profile.`,
      html: userHtml,
    },
    meta: { userId: params.userId, planId: safePlan, invoiceId: params.invoiceId },
  });

  const adminConfig = await resolveAdminEmailConfig();

  const adminHtml = renderBrandedEmailHtml({
    title: 'Zahlung fehlgeschlagen / Payment Failed',
    subtitle: safeEmail,
    bodyHtml: renderDetailTable([
      ['Nutzer / User', safeName],
      ['E-Mail / Email', safeEmail],
      ['User ID', params.userId],
      ['Plan', safePlan],
      ['Invoice ID', params.invoiceId],
      ['Zeitpunkt / Time', timestamp],
    ]),
  });

  const adminMail = await enqueueMailOnce(`pay_fail_admin_${params.userId}_${params.invoiceId}`, {
    to: adminConfig.recipients,
    eventType: 'admin_payment_failed',
    message: {
      subject: `[Nejat Pro] Zahlung fehlgeschlagen: ${safeEmail}`,
      text: `Payment failed for ${safeName} (${safeEmail}) | Plan: ${safePlan} | Invoice: ${params.invoiceId}`,
      html: adminHtml,
    },
    meta: { userId: params.userId, planId: safePlan, invoiceId: params.invoiceId },
  });

  return { userMail, adminMail };
}

export async function sendAdminTestEmail(params: {
  to: string;
  subject: string;
  message: string;
  requestedBy: string;
}): Promise<{ docId: string; to: string; resolvedAdminEmails: AdminEmailResolution }> {
  const safeTo = normalizeEmail(params.to);
  if (!isValidEmail(safeTo)) {
    throw new Error('Invalid recipient email address.');
  }
  const safeSubject = sanitizeHeaderText(params.subject, 180) || 'Trigger Email from Firestore Test';
  const safeMessage = String(params.message || '').slice(0, 5000);
  const timestamp = formatBerlinTimestamp();
  const suffix = crypto.randomBytes(4).toString('hex');
  const docId = sanitizeMailDocId(`admin_test_${Date.now()}_${suffix}`);

  const resolvedAdminEmails = await resolveAdminEmailConfig();

  const html = renderBrandedEmailHtml({
    title: 'Trigger Email from Firestore — Test',
    subtitle: 'Nejat Pro Admin Diagnose / Diagnostic',
    bodyHtml: `
      <p style="margin-top: 0;">Diese Test-E-Mail bestätigt, dass die Firebase Extension <strong>&bdquo;Trigger Email from Firestore&ldquo;</strong> auf <strong>Nejat Pro</strong> aktiv ist.</p>
      <p>This test email confirms that the <strong>&ldquo;Trigger Email from Firestore&rdquo;</strong> Firebase Extension is working on <strong>Nejat Pro</strong>.</p>
      <div style="background-color: #F9FAFB; border-left: 3px solid ${BRAND_GOLD}; padding: 12px 16px; border-radius: 4px; white-space: pre-wrap; margin: 16px 0;">${escapeHtml(safeMessage)}</div>
      ${renderDetailTable([
        ['Absender / From', DEFAULT_FROM],
        ['Empfänger / To', safeTo],
        ['Admin-Empfänger', resolvedAdminEmails.recipients.join(', ')],
        ['Ausgelöst von / Triggered by', params.requestedBy],
        ['Dokument-ID / Doc ID', docId],
        ['Zeitpunkt / Time', timestamp],
      ])}
    `,
    ctaLabel: 'Admin Dashboard öffnen / Open Admin',
    ctaUrl: `${SITE_URL}/admin/dashboard`,
  });

  const text = [
    'Nejat Pro — Trigger Email from Firestore Test',
    '',
    safeMessage,
    '',
    `From: ${DEFAULT_FROM}`,
    `To: ${safeTo}`,
    `Admin recipients: ${resolvedAdminEmails.recipients.join(', ')}`,
    `Triggered by: ${params.requestedBy}`,
    `Doc ID: ${docId}`,
    `Time: ${timestamp}`,
  ].join('\n');

  await enqueueMailOnce(docId, {
    to: safeTo,
    eventType: 'admin_test',
    message: {
      subject: safeSubject,
      text,
      html,
    },
    meta: { requestedBy: params.requestedBy },
  });

  return { docId, to: safeTo, resolvedAdminEmails };
}

export async function lookupUserEmailProfile(userId: string): Promise<{
  email: string | null;
  displayName: string | null;
}> {
  try {
    const db = getAdminFirestore();
    const snap = await db.collection('users').doc(userId).get();
    if (!snap.exists) {
      return { email: null, displayName: null };
    }
    const data = snap.data();
    const email = isValidEmail(data?.email) ? normalizeEmail(data.email) : null;
    const displayName =
      typeof data?.displayName === 'string' && data.displayName.trim()
        ? data.displayName.trim()
        : null;
    return { email, displayName };
  } catch (err) {
    console.warn('lookupUserEmailProfile failed:', err instanceof Error ? err.message : err);
    return { email: null, displayName: null };
  }
}
