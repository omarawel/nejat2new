import { NextRequest, NextResponse } from 'next/server';
import { verifyBearerToken, getAdminFirestore } from '@/lib/firebase-admin';
import { generateVapidKeyPair } from '@/lib/push-server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const BOOTSTRAPPED_ADMIN_EMAIL = 'omerawel7@gmail.com';

async function isAuthorizedAdmin(decoded: {
  uid: string;
  email?: string;
  email_verified?: boolean;
  [key: string]: unknown;
}): Promise<boolean> {
  if (
    decoded.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL &&
    decoded.email_verified === true
  ) {
    return true;
  }
  if (decoded.isAdmin === true || decoded.admin === true) {
    return true;
  }
  try {
    const db = getAdminFirestore();
    const userDoc = await db.collection('users').doc(decoded.uid).get();
    return userDoc.exists && userDoc.data()?.isAdmin === true;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const decoded = await verifyBearerToken(req.headers.get('authorization'));
    if (!decoded) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const allowed = await isAuthorizedAdmin(decoded);
    if (!allowed) {
      return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    }

    const keys = await generateVapidKeyPair();
    return NextResponse.json({
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
    });
  } catch (error) {
    console.error('Error generating VAPID keys:', error);
    return NextResponse.json(
      { error: 'Unable to generate VAPID keys.' },
      { status: 500 }
    );
  }
}
