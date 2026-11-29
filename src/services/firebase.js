import { getApp, getApps, initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';

// The config comes from the .env file. Expo only exposes variables that start with
// EXPO_PUBLIC_, and they must be written out like this so the bundler can replace them.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** False when .env is missing or incomplete; the game then just skips saving. */
export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);

let db = null;

/**
 * Returns the Firestore database, creating it the first time.
 * Long polling is switched on because React Native's network layer does not
 * always support the default streaming connection.
 * @returns {import('firebase/firestore').Firestore | null} null if Firebase is not configured
 */
export function getDb() {
  if (!isFirebaseConfigured) return null;
  if (!db) {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    try {
      db = initializeFirestore(app, { experimentalForceLongPolling: true });
    } catch {
      db = getFirestore(app); // already initialised (e.g. after a fast refresh)
    }
  }
  return db;
}
