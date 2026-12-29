import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getAdminFirestore, verifyBearerToken } from '@/lib/firebase-admin';
import {
  apiError,
  apiJson,
  checkRateLimit,
  getClientIpHash,
  verifyAdminRequest,
} from '@/lib/content-api-auth';
import {
  isValidEmail,
  normalizeLang,
  sendAmbassadorApplicationEmails,
  sendAmbassadorDecisionEmails,
  sendContactEmails,
  sendSignupEmails,
} from '@/lib/email-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const safeIdRegex = /^[a-zA-Z0-9_-]{4,128}$/;

const triggerSchema = z.discriminatedUnion('event', [
  z.object({
    event: z.literal('signup_welcome'),
    language: z.enum(['de', 'en']).optional(),
  }),
  z.object({
    event: z.literal('contact_submission'),
    submissionId: z.string().regex(safeIdRegex, 'Invalid submissionId'),
    language: z.enum(['de', 'en']).optional(),
  }),
  z.object({
    event: z.literal('ambassador_application'),
    applicationId: z.string().regex(safeIdRegex, 'Invalid applicationId'),
    language: z.enum(['de', 'en']).optional(),
  }),
  z.object({
    event: z.literal('ambassador_decision'),
    applicationId: z.string().regex(safeIdRegex, 'Invalid applicationId'),
    status: z.enum(['approved', 'rejected']),
    referralCode: z.string().max(80).optional().nullable(),
    language: z.enum(['de', 'en']).optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const ipHash = getClientIpHash(req);
  const ipRl = checkRateLimit(`mail-trigger:${ipHash}`, 20);
  if (!ipRl.allowed) {
    return apiError(
      'RATE_LIMIT_EXCEEDED',
      'Too many email trigger requests. Please wait a moment.',
      429,
      undefined,
      ipRl
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return apiError('INVALID_JSON', 'Request body must be valid JSON.', 400);
  }

  const parsed = triggerSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('VALIDATION_ERROR', 'Invalid mail trigger payload.', 400, parsed.error.flatten());
  }

  const data = parsed.data;
  const lang = normalizeLang(data.language);

  try {
    const db = getAdminFirestore();

    if (data.event === 'signup_welcome') {
      const decoded = await verifyBearerToken(req.headers.get('authorization'));
      if (!decoded) {
        return apiError('UNAUTHORIZED', 'Valid Firebase ID token required.', 401);
      }

      const userSnap = await db.collection('users').doc(decoded.uid).get();
      const userData = userSnap.exists ? userSnap.data() : undefined;
      const email = isValidEmail(userData?.email)
        ? userData.email
        : isValidEmail(decoded.email)
        ? decoded.email
        : null;

      if (!email) {
        return apiError('MISSING_EMAIL', 'No valid email address found for this account.', 400);
      }

      const displayName =
        typeof userData?.displayName === 'string' && userData.displayName.trim()
          ? userData.displayName.trim()
          : typeof decoded.name === 'string'
          ? decoded.name
          : null;

      const signInProvider =
        (typeof userData?.provider === 'string' && userData.provider) ||
        (decoded.firebase?.sign_in_provider ?? 'password');

      const country =
        typeof userData?.country === 'string' && userData.country.trim()
          ? userData.country.trim()
          : null;

      const result = await sendSignupEmails({
        userId: decoded.uid,
        email,
        displayName,
        provider: signInProvider === 'google.com' ? 'Google' : signInProvider,
        country,
        language: lang,
      });

      return apiJson({ ok: true, event: data.event, ...result }, 200, ipRl);
    }

    if (data.event === 'contact_submission') {
      const subSnap = await db.collection('contactSubmissions').doc(data.submissionId).get();
      if (!subSnap.exists) {
        return apiError('NOT_FOUND', 'Contact submission not found.', 404);
      }

      const sub = subSnap.data();
      if (!sub || !isValidEmail(sub.email)) {
        return apiError('INVALID_SUBMISSION', 'Submission does not contain a valid email.', 400);
      }

      const result = await sendContactEmails({
        submissionId: data.submissionId,
        name: String(sub.name || 'Visitor'),
        email: sub.email,
        subject: String(sub.subject || 'Contact Request'),
        message: String(sub.message || ''),
        language: lang,
      });

      return apiJson({ ok: true, event: data.event, ...result }, 200, ipRl);
    }

    if (data.event === 'ambassador_application') {
      const decoded = await verifyBearerToken(req.headers.get('authorization'));
      if (!decoded) {
        return apiError('UNAUTHORIZED', 'Valid Firebase ID token required.', 401);
      }

      const appSnap = await db.collection('ambassadorApplications').doc(data.applicationId).get();
      if (!appSnap.exists) {
        return apiError('NOT_FOUND', 'Ambassador application not found.', 404);
      }

      const app = appSnap.data();
      if (!app || app.userId !== decoded.uid) {
        return apiError('FORBIDDEN', 'You can only trigger email for your own application.', 403);
      }

      if (!isValidEmail(app.email)) {
        return apiError('INVALID_EMAIL', 'Application does not contain a valid email.', 400);
      }

      const result = await sendAmbassadorApplicationEmails({
        applicationId: data.applicationId,
        userId: decoded.uid,
        firstName: String(app.firstName || ''),
        lastName: String(app.lastName || ''),
        email: app.email,
        why: String(app.why || ''),
        language: lang,
      });

      return apiJson({ ok: true, event: data.event, ...result }, 200, ipRl);
    }

    if (data.event === 'ambassador_decision') {
      const adminAuth = await verifyAdminRequest(req);
      if (!adminAuth.ok) {
        return adminAuth.response;
      }

      const appSnap = await db.collection('ambassadorApplications').doc(data.applicationId).get();
      if (!appSnap.exists) {
        return apiError('NOT_FOUND', 'Ambassador application not found.', 404);
      }

      const app = appSnap.data();
      if (!app || !isValidEmail(app.email)) {
        return apiError('INVALID_EMAIL', 'Application does not contain a valid email.', 400);
      }

      const name = `${String(app.firstName || '').trim()} ${String(app.lastName || '').trim()}`.trim();
      const result = await sendAmbassadorDecisionEmails({
        applicationId: data.applicationId,
        email: app.email,
        name: name || 'Applicant',
        status: data.status,
        referralCode: data.referralCode ?? null,
        language: lang,
      });

      return apiJson({ ok: true, event: data.event, ...result }, 200, ipRl);
    }

    return apiError('UNKNOWN_EVENT', 'Unsupported email event.', 400);
  } catch (err) {
    console.error('Error in /api/mail/trigger:', err instanceof Error ? err.message : err);
    return apiError(
      'MAIL_QUEUE_ERROR',
      'Unable to enqueue email notification at this time.',
      503
    );
  }
}
