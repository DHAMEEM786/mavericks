import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Read configuration from environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCnzOQNa5F6BvW-J4x3Rv67AaFTW2AadH4",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "silverhands-45837.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "silverhands-45837",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "silverhands-45837.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "998277323572",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:998277323572:web:2a73a9b6714ac46ba22361",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-SQ91Q341J9"
};

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
export const storage = getStorage(app);

// Analytics optional initialization
export let analytics: ReturnType<typeof getAnalytics> | null = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Analytics ignored if unsupported
  });
}

export default app;
