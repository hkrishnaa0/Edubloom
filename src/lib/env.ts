/**
 * Environment variable utilities for Firebase configuration
 */

// Test if environment variables are being loaded at all
console.log('Environment test:', {
  NODE_ENV: import.meta.env.MODE,
  DEV: import.meta.env.DEV,
  PROD: import.meta.env.PROD,
  BASE_URL: import.meta.env.BASE_URL,
  // Test a simple environment variable
  TEST_VAR: import.meta.env.VITE_TEST_VAR || 'undefined',
});

export const getFirebaseEnvVars = () => {
  const envVars = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
  };

  // Debug: Log environment variables (only in development)
  if (import.meta.env.DEV) {
    console.log('Raw environment variables:', {
      VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
      VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
      VITE_FIREBASE_MEASUREMENT_ID: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
    });
    
    console.log('Firebase Environment Variables:', {
      apiKey: envVars.apiKey ? '✓ Set' : '✗ Missing',
      authDomain: envVars.authDomain ? '✓ Set' : '✗ Missing',
      projectId: envVars.projectId ? '✓ Set' : '✗ Missing',
      storageBucket: envVars.storageBucket ? '✓ Set' : '✗ Missing',
      messagingSenderId: envVars.messagingSenderId ? '✓ Set' : '✗ Missing',
      appId: envVars.appId ? '✓ Set' : '✗ Missing',
      measurementId: envVars.measurementId ? '✓ Set' : '✗ Missing',
    });
  }

  return envVars;
};

export const validateFirebaseEnvVars = () => {
  const envVars = getFirebaseEnvVars();
  const requiredVars = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
  
  const missingVars = requiredVars.filter(key => !envVars[key as keyof typeof envVars]);
  
  if (missingVars.length > 0) {
    throw new Error(
      `Missing required Firebase environment variables: ${missingVars.map(key => `VITE_FIREBASE_${key.toUpperCase()}`).join(', ')}. ` +
      'Please check your .env file and ensure all Firebase credentials are properly configured.'
    );
  }
  
  return true;
};
