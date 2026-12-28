import { getStorage } from 'firebase-admin/storage';
import { getAdminApp } from './firebase-admin';
import firebaseConfig from '../../firebase-applet-config.json';

export function getAdminStorageBucket() {
  const app = getAdminApp();
  return getStorage(app).bucket(firebaseConfig.storageBucket);
}
