// FIX: Switch to Firebase v8 compat imports and initialization to fix module export errors.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

// Firebase configuration from environment variables
// These are loaded from .env file and exposed via vite.config.ts
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.FIREBASE_APP_ID || '',
};

// Validate Firebase configuration
const requiredFields = ['apiKey', 'authDomain', 'projectId', 'appId'];
const missingFields = requiredFields.filter(field => !firebaseConfig[field as keyof typeof firebaseConfig]);

if (missingFields.length > 0 && process.env.NODE_ENV !== 'test') {
  console.warn(
    `Missing Firebase configuration: ${missingFields.join(', ')}. ` +
    'Please set these in your .env file. Firebase authentication will not work without these values.'
  );
}

if (!firebase.apps.length) {
  try {
    firebase.initializeApp(firebaseConfig);
  } catch (error) {
    console.error('Failed to initialize Firebase:', error);
  }
}

export const auth = firebase.auth();