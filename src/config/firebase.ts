import { initializeApp, type FirebaseApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from 'firebase/app-check';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyB_vBGL4CyRPiDWgUjTxuJo2aUCVb34Y_8',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'cybervault-24007.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'cybervault-24007',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'cybervault-24007.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '354484307824',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:354484307824:web:c5814b5130bce10d97f1b5',
};

const recaptchaSiteKey =
  import.meta.env.VITE_FIREBASE_APPCHECK_RECAPTCHA_SITE_KEY ||
  '6Le8U3UsAAAAALEmOjoi0QlkJHsVFrO8THa2DGpl';

const isLocalhost = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
if (isLocalhost) {
  (self as unknown as Record<string, unknown>).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let appCheck: AppCheck | null = null;
let firebaseReady = false;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  appCheck = initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(recaptchaSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
  firebaseReady = true;
} catch (error) {
  console.error('[CyberVault] Firebase init failed:', error);
}

export { app, auth, db, appCheck, firebaseReady };
