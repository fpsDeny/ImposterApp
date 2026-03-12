// ─────────────────────────────────────────────────────────────
//  FIREBASE CONFIGURATION
//  1. Go to https://console.firebase.google.com
//  2. Create a new project (or use existing)
//  3. Add a Web App and copy the config below
//  4. Enable Firestore Database in test mode
// ─────────────────────────────────────────────────────────────

import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
