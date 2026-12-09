import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import type { z } from 'zod';
import { DEFAULT_CATEGORIES } from '@/lib/categories';
import { DEFAULT_LEGAL_CONTENT } from '@/lib/legal';
import { db, functions } from '@/lib/firebase';
import { localDate, localTime } from '@/lib/stats';
import {
  appSettingsSchema,
  categorySchema,
  DEFAULT_APP_SETTINGS,
  DEFAULT_REWARD_SETTINGS,
  gameResultSchema,
  legalContentSchema,
  questionDocSchema,
  quizSchema,
  redemptionSchema,
  rewardSettingsSchema,
  userProfileSchema,
  type AppSettings,
  type Category,
  type GameResult,
  type LegalContent,
  type Question,
  type Quiz,
  type Redemption,
  type RewardSettings,
} from '@/lib/types';
import type { EncryptedValue } from '@/lib/crypto';

// Every Firestore read and write of the player-facing app goes through this module.
// Admin-only writes live in src/lib/admin-api.ts (loaded with the admin panel).

export const COLLECTIONS = {
  results: 'KBCResults',
  users: 'Users',
  devices: 'devices',
  feedback: 'Feedback',
  categories: 'categories',
  quizzes: 'quizzes',
  notifications: 'notifications',
  settings: 'settings',
  modes: 'modes',
  redemptions: 'redemptions',
  activity: 'activity',
} as const;

export const SETTINGS_DOC_ID = 'app';
export const REWARDS_DOC_ID = 'rewards';
export const CONTENT_DOC_ID = 'content';

/** Parses each document with the schema and skips (instead of crashing on) malformed ones. */
export function parseDocs<S extends z.ZodType>(docs: QueryDocumentSnapshot[], schema: S): (z.infer<S> & { id: string })[] {
  const parsed: (z.infer<S> & { id: string })[] = [];
  for (const snapshot of docs) {
    const result = schema.safeParse(snapshot.data());
    if (result.success) parsed.push({ ...(result.data as object), id: snapshot.id } as z.infer<S> & { id: string });
  }
  return parsed;
}

export async function fetchQuestions(collectionId: string): Promise<Question[]> {
  const snapshot = await getDocs(collection(db, collectionId));
  return parseDocs(snapshot.docs, questionDocSchema);
}

export async function fetchCategories(): Promise<Category[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.categories));
  const categories = parseDocs(snapshot.docs, categorySchema).sort((a, b) => a.order - b.order);
  return categories.length > 0 ? categories : DEFAULT_CATEGORIES;
}

export async function fetchQuizzes(): Promise<Quiz[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.quizzes));
  return parseDocs(snapshot.docs, quizSchema).filter((q) => q.active);
}

export async function fetchAppSettings(): Promise<AppSettings> {
  const snapshot = await getDoc(doc(db, COLLECTIONS.settings, SETTINGS_DOC_ID));
  if (!snapshot.exists()) return DEFAULT_APP_SETTINGS;
  const parsed = appSettingsSchema.safeParse(snapshot.data());
  return parsed.success ? parsed.data : DEFAULT_APP_SETTINGS;
}

/** Privacy Policy, Terms and contact e-mail; the built-in text until an admin saves their own. */
export async function fetchLegalContent(): Promise<LegalContent> {
  const snapshot = await getDoc(doc(db, COLLECTIONS.settings, CONTENT_DOC_ID));
  if (!snapshot.exists()) return DEFAULT_LEGAL_CONTENT;
  const parsed = legalContentSchema.safeParse(snapshot.data());
  return parsed.success ? parsed.data : DEFAULT_LEGAL_CONTENT;
}

/** The latest games of every player (newest first). */
export async function fetchRecentResults(max = 300): Promise<GameResult[]> {
  const snapshot = await getDocs(query(collection(db, COLLECTIONS.results), orderBy('Created', 'desc'), limit(max)));
  return parseDocs(snapshot.docs, gameResultSchema);
}

/** All games of one player (newest first). Sorted here so no composite index is needed. */
export async function fetchMyResults(email: string): Promise<GameResult[]> {
  const snapshot = await getDocs(query(collection(db, COLLECTIONS.results), where('Email', '==', email)));
  return parseDocs(snapshot.docs, gameResultSchema).sort(
    (a, b) => (b.Created?.getTime() ?? 0) - (a.Created?.getTime() ?? 0)
  );
}

export async function saveResult(user: User, amount: number, category: string): Promise<void> {
  const now = new Date();
  await addDoc(collection(db, COLLECTIONS.results), {
    Name: user.displayName,
    Amount: amount,
    Time: localTime(now),
    Date: localDate(now),
    Email: user.email,
    PhotoURL: user.photoURL,
    Created: now,
    Category: category,
  });
}

/** Creates or refreshes the player's profile. Never writes Role: only the setUserRole function may. */
export async function saveUserProfile(user: User): Promise<void> {
  if (!user.email) return;
  await setDoc(
    doc(db, COLLECTIONS.users, user.email),
    {
      Name: user.displayName,
      Email: user.email,
      PhotoURL: user.photoURL,
      Uid: user.uid,
      'SignIn time': new Date(),
    },
    { merge: true }
  );
}

export interface SendOtpResult {
  ok: true;
  expiresInSeconds: number;
  resendInSeconds: number;
}

/** Email sign up, step 1: the sendOtp Cloud Function emails a 6-digit code (valid 10 minutes). */
export async function sendSignUpOtp(email: string): Promise<SendOtpResult> {
  const result = await httpsCallable<{ email: string }, SendOtpResult>(functions, 'sendOtp')({ email });
  return result.data;
}

/** Email sign up, step 2: verifyOtp checks the code and creates the Firebase Auth account. */
export async function verifySignUpOtp(email: string, otp: string, password: string): Promise<void> {
  await httpsCallable<{ email: string; otp: string; password: string }, { ok: true }>(functions, 'verifyOtp')({ email, otp, password });
}

export async function sendFeedback(user: User | null, feedback: string, recommendation: string): Promise<void> {
  await addDoc(collection(db, COLLECTIONS.feedback), {
    Feedback: feedback,
    'Any Recommendation': recommendation,
    Created: new Date().toISOString(),
    Name: user == null ? 'Guest user' : user.displayName,
    Email: user == null ? 'Guest user' : user.email,
    Status: 'new',
  });
}

/** Stores an encrypted push token under Users/{email}/devices/{sha256(token)}. */
export async function saveDevice(email: string, tokenHash: string, token: EncryptedValue): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.users, email, COLLECTIONS.devices, tokenHash), {
    token,
    userAgent: navigator.userAgent.slice(0, 200),
    updatedAt: serverTimestamp(),
  });
}

export async function deleteDevice(email: string, tokenHash: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.users, email, COLLECTIONS.devices, tokenHash));
}

/* Coins and payouts */

/** The "settings/rewards" document (coin values and the redeem threshold), or the defaults until an admin saves it. */
export async function fetchRewardSettings(): Promise<RewardSettings> {
  const snapshot = await getDoc(doc(db, COLLECTIONS.settings, REWARDS_DOC_ID));
  return snapshot.exists() ? rewardSettingsSchema.parse(snapshot.data()) : DEFAULT_REWARD_SETTINGS;
}

export interface Wallet {
  coins: number;
  earned: number;
  redeemed: number;
  settings: RewardSettings;
  /** The player's payout requests, newest first. */
  redemptions: Redemption[];
}

/** Balance, totals, the redeem threshold and the player's payout requests (sorted here, so no composite index is needed). */
export async function fetchMyWallet(email: string): Promise<Wallet> {
  const [profile, settings, requests] = await Promise.all([
    getDoc(doc(db, COLLECTIONS.users, email)),
    fetchRewardSettings(),
    getDocs(query(collection(db, COLLECTIONS.redemptions), where('email', '==', email))),
  ]);
  const parsed = profile.exists() ? userProfileSchema.safeParse(profile.data()) : null;
  const data = parsed?.success ? parsed.data : null;
  return {
    coins: data?.Coins ?? 0,
    earned: data?.CoinsEarned ?? 0,
    redeemed: data?.CoinsRedeemed ?? 0,
    settings,
    redemptions: parseDocs(requests.docs, redemptionSchema).sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)),
  };
}

/** Asks an admin to pay out coins. The coins leave the balance only when the request is approved. */
export async function requestRedemption(user: User, coins: number, reward: string): Promise<void> {
  if (!user.email) throw new Error('Sign in with an account that has an e-mail address to request a payout.');
  await addDoc(collection(db, COLLECTIONS.redemptions), {
    email: user.email,
    name: user.displayName,
    coins,
    reward,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}
