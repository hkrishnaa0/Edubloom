import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, getAuth, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFirebaseEnvVars, validateFirebaseEnvVars } from './env';

// Validate environment variables
validateFirebaseEnvVars();

const firebaseConfig = getFirebaseEnvVars();

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;

// Configure persistence for web app sessions
setPersistence(auth, browserLocalPersistence).catch(() => {
  // ignore persistence failures, fallback to default
});

