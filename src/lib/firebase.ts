import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { firebaseConfigResult } from '@/lib/env';

// The web config of your Firebase project (Project settings -> Your apps). Put the values in .env.local (see .env.example).
// main.tsx checks firebaseConfigResult before this module is loaded, so this only throws if that check is bypassed.
if (!firebaseConfigResult.success) {
  throw new Error(`Missing Firebase config: ${firebaseConfigResult.missing.join(', ')}`);
}

export const app = getApps().length ? getApp() : initializeApp(firebaseConfigResult.config);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const functions = getFunctions(app);
