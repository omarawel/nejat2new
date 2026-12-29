import { NextRequest } from 'next/server';
import { z } from 'zod';
import { getAdminFirestore } from '@/lib/firebase-admin';
import { apiError, apiJson, verifyAdminRequest } from '@/lib/content-api-auth';
import {
  DEFAULT_FROM,
  MAIL_COLLECTION,
  OFFICIAL_EMAIL,
  isValidEmail,
  resolveAdminEmailConfig,
  sendAdminTestEmail,
} from '@/lib/email-service';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const testMailSchema = z.object({
  to: z.string().trim().email().max(254).optional(),
  subject: z.string().trim().min(2).max(180).optional(),
  message: z.string().trim().min(2).max(4000).optional(),
});

interface MailQueueItem {
  id: string;
  to: string[];
  subject: string;
  eventType: string;
  createdAtMs: number | null;
  deliveryState: string;
  deliveryError: string | null;
  attempts: number | null;
  endTimeMs: number | null;
}

function serializeMailDoc(id: string, data: Record<string, unknown>): MailQueueItem {
  const rawTo = data.to;
  const toList = Array.isArray(rawTo)
    ? rawTo.filter((v): v is string => typeof v === 'string')
    : typeof rawTo === 'string'
    ? [rawTo]
    : [];

  const msg = (data.message && typeof data.message === 'object' ? data.message : {}) as Record<
    string,
    unknown
  >;
  const delivery = (
    data.delivery && typeof data.delivery === 'object' ? data.delivery : null
  ) as Record<string, unknown> | null;

  const createdAt = data.createdAt as { toMillis?: () => number } | undefined;
  const endTime = delivery?.endTime as { toMillis?: () => number } | undefined;

  return {
    id,
    to: toList,
    subject: typeof msg.subject === 'string' ? msg.subject : '(No subject)',
    eventType: typeof data.eventType === 'string' ? data.eventType : 'legacy',
    createdAtMs: createdAt && typeof createdAt.toMillis === 'function' ? createdAt.toMillis() : null,
    deliveryState:
      delivery && typeof delivery.state === 'string' ? delivery.state.toUpperCase() : 'PENDING',
    deliveryError: delivery && typeof delivery.error === 'string' ? delivery.error : null,
    attempts: delivery && typeof delivery.attempts === 'number' ? delivery.attempts : null,
    endTimeMs: endTime && typeof endTime.toMillis === 'function' ? endTime.toMillis() : null,
  };
}

export async function GET(req: NextRequest) {
  const adminAuth = await verifyAdminRequest(req);
  if (!adminAuth.ok) {
    return adminAuth.response;
  }

  const { searchParams } = new URL(req.url);
  const docIdParam = searchParams.get('docId')?.trim() || '';

  try {
    const db = getAdminFirestore();

    if (docIdParam) {
      if (!/^[a-zA-Z0-9_-]{4,128}$/.test(docIdParam)) {
        return apiError('INVALID_ID', 'Invalid mail document ID.', 400);
      }
      const snap = await db.collection(MAIL_COLLECTION).doc(docIdParam).get();
      if (!snap.exists) {
        return apiError('NOT_FOUND', 'Mail document not found.', 404);
      }
      return apiJson({
        ok: true,
        item: serializeMailDoc(snap.id, (snap.data() || {}) as Record<string, unknown>),
      });
    }

    const adminConfig = await resolveAdminEmailConfig();
    let recent: MailQueueItem[] = [];
    try {
      const snap = await db
        .collection(MAIL_COLLECTION)
        .orderBy('createdAt', 'desc')
        .limit(10)
        .get();
      recent = snap.docs.map((d) =>
        serializeMailDoc(d.id, (d.data() || {}) as Record<string, unknown>)
      );
    } catch (qErr) {
      console.warn(
        'GET /api/admin/email-test: recent mail query warning:',
        qErr instanceof Error ? qErr.message : qErr
      );
    }

    return apiJson({
      ok: true,
      from: DEFAULT_FROM,
      officialEmail: OFFICIAL_EMAIL,
      adminConfig,
      recent,
    });
  } catch (err) {
    console.error('GET /api/admin/email-test error:', err instanceof Error ? err.message : err);
    return apiError('BACKEND_UNAVAILABLE', 'Could not read email status from Firestore.', 503);
  }
}

export async function POST(req: NextRequest) {
  const adminAuth = await verifyAdminRequest(req);
  if (!adminAuth.ok) {
    return adminAuth.response;
  }

  let body: unknown = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const parsed = testMailSchema.safeParse(body);
  if (!parsed.success) {
    return apiError('VALIDATION_ERROR', 'Invalid test email payload.', 400, parsed.error.flatten());
  }

  const targetEmail =
    parsed.data.to && isValidEmail(parsed.data.to)
      ? parsed.data.to
      : adminAuth.email && isValidEmail(adminAuth.email)
      ? adminAuth.email
      : OFFICIAL_EMAIL;

  const subject = parsed.data.subject || 'Nejat Pro — Trigger Email from Firestore Test';
  const message =
    parsed.data.message ||
    'Dies ist eine Test-E-Mail vom Nejat Pro Admin Dashboard. / This is a test email from the Nejat Pro Admin Dashboard.';

  try {
    const result = await sendAdminTestEmail({
      to: targetEmail,
      subject,
      message,
      requestedBy: adminAuth.email || adminAuth.uid,
    });

    return apiJson({
      ok: true,
      docId: result.docId,
      to: result.to,
      from: DEFAULT_FROM,
      adminConfig: result.resolvedAdminEmails,
      deliveryState: 'PENDING',
    });
  } catch (err) {
    console.error('POST /api/admin/email-test error:', err instanceof Error ? err.message : err);
    return apiError('BACKEND_UNAVAILABLE', 'Could not create test mail document in Firestore.', 503);
  }
}
