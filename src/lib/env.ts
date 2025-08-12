export const getFirebaseEnvVars = () => {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  };
};

export const validateFirebaseEnvVars = () => {
  const envVars = getFirebaseEnvVars();
  const required = [
    'apiKey',
    'authDomain',
    'projectId',
    'storageBucket',
    'messagingSenderId',
    'appId',
  ] as const;

  const missing = required.filter((k) => !envVars[k]);
  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase env vars: ${missing
        .map((k) => `VITE_FIREBASE_${k.toUpperCase()}`)
        .join(', ')}`
    );
  }
  return true;
};

