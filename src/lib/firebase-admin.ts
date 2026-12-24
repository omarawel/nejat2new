import { initializeApp, getApps, getApp, type App } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import firebaseConfig from '../../firebase-applet-config.json';

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApp();
  }
  return initializeApp({
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
  });
}

export function getAdminFirestore(): Firestore {
  const app = getAdminApp();
  const dbId = firebaseConfig.firestoreDatabaseId;
  if (dbId && dbId !== '(default)') {
    return getFirestore(app, dbId);
  }
  return getFirestore(app);
}

export function getAdminStorageBucket() {
  const app = getAdminApp();
  return getStorage(app).bucket(firebaseConfig.storageBucket);
}

export async function verifyBearerToken(authHeader: string | null): Promise<DecodedIdToken | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return null;
  }
  try {
    const app = getAdminApp();
    return await getAuth(app).verifyIdToken(token);
  } catch (error) {
    console.warn('Firebase ID token verification failed:', error instanceof Error ? error.message : 'invalid token');
    return null;
  }
}
