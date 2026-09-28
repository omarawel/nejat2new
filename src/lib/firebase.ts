
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";
import { getFunctions } from "firebase/functions";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAmvETQfNyHc6cwokHhmagmxOsTPODoCK8",
  authDomain: "nejat33.firebaseapp.com",
  projectId: "nejat33",
  storageBucket: "nejat33.firebasestorage.app",
  messagingSenderId: "1006060080887",
  appId: "1:1006060080887:web:e0add455d200c54f378df2"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// FIX: Force long polling for stable connections in Cloud Workstation / AI Studio environments.
// This prevents "Could not reach Cloud Firestore backend" and GRPC errors (Error ID: ca9).
const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

const storage = getStorage(app);
const functions = getFunctions(app);

// Initialize Analytics if not already initialized
let analytics;
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app);
}

export { app, auth, db, storage, functions, analytics };
