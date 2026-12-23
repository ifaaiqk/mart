import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
const key = process.env.FIREBASE_SERVICE_ACCOUNT || readFileSync(new URL('./serviceAccount.json', import.meta.url), 'utf8');
initializeApp({ credential: cert(JSON.parse(key)) });
export const auth = getAuth();
export const db = getFirestore();
