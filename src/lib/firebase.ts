import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, indexedDBLocalPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFirebaseEnvVars, validateFirebaseEnvVars } from './env';
import { Capacitor } from '@capacitor/core';

// Validate environment variables
validateFirebaseEnvVars();

const firebaseConfig = getFirebaseEnvVars();

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

// Configure persistence for web and native app sessions
const persistence = Capacitor.isNativePlatform() ? indexedDBLocalPersistence : browserLocalPersistence;
setPersistence(auth, persistence).catch(() => {
  // ignore persistence failures, fallback to default
});
