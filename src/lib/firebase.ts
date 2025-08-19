import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, indexedDBLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getFirebaseEnvVars, validateFirebaseEnvVars } from './env';
import { Capacitor } from '@capacitor/core';

// Validate environment variables
validateFirebaseEnvVars();

const firebaseConfig = getFirebaseEnvVars();

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
// Use initializeFirestore to improve compatibility with restricted networks
// Guard against HMR re-evaluation calling initializeFirestore multiple times
export const db = (() => {
  try {
    return initializeFirestore(app, {
      experimentalAutoDetectLongPolling: true,
      experimentalForceLongPolling: true,
      ignoreUndefinedProperties: true,
    });
  } catch (e) {
    // If already initialized, return existing instance
    return getFirestore(app);
  }
})();
export const storage = getStorage(app);
export default app;

// Configure persistence for web and native app sessions
const persistence = Capacitor.isNativePlatform() ? indexedDBLocalPersistence : browserLocalPersistence;
setPersistence(auth, persistence).catch(() => {
  // ignore persistence failures, fallback to default
});
