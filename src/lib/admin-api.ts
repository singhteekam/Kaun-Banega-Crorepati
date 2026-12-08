import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { COLLECTIONS, CONTENT_DOC_ID, fetchRecentResults, parseDocs, REWARDS_DOC_ID, SETTINGS_DOC_ID } from '@/lib/api';
import { CATEGORY_PREFIX, DEFAULT_CATEGORIES } from '@/lib/categories';
import { auth, db, functions } from '@/lib/firebase';
import { STARTER_MODES } from '@/lib/modes';
import { localDate, localTime } from '@/lib/stats';
import {
  adminActivitySchema,
  categorySchema,
  feedbackSchema,
  gameResultSchema,
  modeSchema,
  notificationSchema,
  questionDocSchema,
  quizSchema,
  redemptionSchema,
  userProfileSchema,
  type AdminActivity,
  type AppSettings,
  type Category,
  type Feedback,
  type GameResult,
  type LegalContent,
  type Mode,
  type PushNotification,
  type Question,
  type QuestionDoc,
  type Quiz,
  type Redemption,
  type RedemptionStatus,
  type RewardSettings,
  type Role,
  type UserProfile,
} from '@/lib/types';

// Admin-only reads and writes. Firestore rules (firestore.rules) reject every one of these unless the caller's
// ID token carries the admin custom claim, so hiding the UI is not what protects the data.

const strip = <T extends { id: string }>({ id: _id, ...rest }: T) => rest;

/* Users and roles */

export async function listUsers(): Promise<UserProfile[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.users));
  return parseDocs(snapshot.docs, userProfileSchema).sort((a, b) => (a.Name ?? a.Email).localeCompare(b.Name ?? b.Email));
}

/** Adds a player before they first sign in; their Google sign-in fills in the rest. New users always start as "user". */
export async function createUser(name: string, email: string): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.users, email), { Name: name, Email: email, Role: 'user' });
}

export async function renameUser(email: string, name: string): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.users, email), { Name: name });
}

/** Sets the admin custom claim and mirrors it to Users/{email}.Role (functions/index.js → setUserRole). */
export async function setUserRole(email: string, role: Role): Promise<void> {
  await httpsCallable<{ email: string; role: Role }, { ok: true }>(functions, 'setUserRole')({ email, role });
}

/** Deletes the sign-in account, profile and registered devices (functions/index.js → deleteUserAccount). */
export async function deleteUserAccount(email: string): Promise<void> {
  await httpsCallable<{ email: string }, { ok: true }>(functions, 'deleteUserAccount')({ email });
}

/* Categories */

export async function listCategories(): Promise<Category[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.categories));
  return parseDocs(snapshot.docs, categorySchema).sort((a, b) => a.order - b.order);
}

/** "Space & Planets" → "KBC-Category-SpaceAndPlanets": the collection that holds the category's questions. */
export function categoryIdFor(name: string): string {
  const words = name.replace(/&/g, ' and ').split(/[^A-Za-z0-9]+/).filter(Boolean);
  return CATEGORY_PREFIX + words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
}

export async function saveCategory(category: Category): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.categories, category.id), strip(category));
}

export async function deleteCategory(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.categories, id));
}

/** Copies the seven built-in categories into Firestore so they can be edited. */
export async function importDefaultCategories(): Promise<void> {
  const batch = writeBatch(db);
  for (const category of DEFAULT_CATEGORIES) batch.set(doc(db, COLLECTIONS.categories, category.id), strip(category));
  await batch.commit();
}

/* Quizzes */

export async function listQuizzes(): Promise<Quiz[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.quizzes));
  return parseDocs(snapshot.docs, quizSchema).sort((a, b) => a.title.localeCompare(b.title));
}

export async function saveQuiz(quiz: Omit<Quiz, 'id'>, id?: string): Promise<void> {
  if (id) await setDoc(doc(db, COLLECTIONS.quizzes, id), quiz);
  else await addDoc(collection(db, COLLECTIONS.quizzes), quiz);
}

export async function deleteQuiz(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.quizzes, id));
}

/* Questions (one collection per category) */

export async function listQuestions(collectionId: string): Promise<Question[]> {
  const snapshot = await getDocs(collection(db, collectionId));
  return parseDocs(snapshot.docs, questionDocSchema).sort((a, b) => a.question.localeCompare(b.question));
}

export async function saveQuestion(collectionId: string, question: QuestionDoc, id?: string): Promise<void> {
  if (id) await setDoc(doc(db, collectionId, id), question);
  else await addDoc(collection(db, collectionId), question);
}

export async function deleteQuestion(collectionId: string, id: string): Promise<void> {
  await deleteDoc(doc(db, collectionId, id));
}

/* Scores */

export const listScores = () => fetchRecentResults(500);

export interface ScoreInput {
  Name: string;
  Email: string;
  Amount: number;
  Category: string;
}

export async function saveScore(score: ScoreInput, existing?: GameResult): Promise<void> {
  if (existing) {
    await updateDoc(doc(db, COLLECTIONS.results, existing.id), { ...score });
    return;
  }
  const now = new Date();
  await addDoc(collection(db, COLLECTIONS.results), { ...score, PhotoURL: null, Date: localDate(now), Time: localTime(now), Created: now });
}

export async function deleteScore(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.results, id));
}

/* Push notifications: the sendNotification function delivers each new document. */

export async function listNotifications(): Promise<PushNotification[]> {
  const snapshot = await getDocs(query(collection(db, COLLECTIONS.notifications), orderBy('createdAt', 'desc'), limit(200)));
  return parseDocs(snapshot.docs, notificationSchema);
}

export async function queueNotification(input: { title: string; body: string; link: string; target: string }, createdBy: string): Promise<void> {
  await addDoc(collection(db, COLLECTIONS.notifications), {
    ...input,
    status: 'queued',
    successCount: 0,
    failureCount: 0,
    createdBy,
    createdAt: serverTimestamp(),
  });
}

export async function deleteNotification(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.notifications, id));
}

/* Feedback */

export async function listFeedback(): Promise<Feedback[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.feedback));
  return parseDocs(snapshot.docs, feedbackSchema).sort((a, b) => b.Created.localeCompare(a.Created));
}

export async function setFeedbackStatus(id: string, status: Feedback['Status']): Promise<void> {
  await updateDoc(doc(db, COLLECTIONS.feedback, id), { Status: status });
}

export async function deleteFeedback(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.feedback, id));
}

/* App settings */

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.settings, SETTINGS_DOC_ID), settings);
}

/* Activity log: one entry per successful admin write (see useAdminResource). */

export async function logAdminAction(action: string, detail: string): Promise<void> {
  await addDoc(collection(db, COLLECTIONS.activity), {
    actor: auth.currentUser?.email ?? 'unknown',
    action,
    detail,
    createdAt: serverTimestamp(),
  });
}

export async function listAdminActivity(max = 200): Promise<AdminActivity[]> {
  const snapshot = await getDocs(query(collection(db, COLLECTIONS.activity), orderBy('createdAt', 'desc'), limit(max)));
  return parseDocs(snapshot.docs, adminActivitySchema);
}

/* Bans and coins */

/** Disables (or re-enables) the sign-in account and mirrors it to Users/{email}.Banned (functions/index.js → setUserBanned). */
export async function setUserBanned(email: string, banned: boolean): Promise<void> {
  await httpsCallable<{ email: string; banned: boolean }, { ok: true }>(functions, 'setUserBanned')({ email, banned });
}

/** Adds (or with a negative change, removes) coins. The balance can't go below zero. */
export async function adjustUserCoins(email: string, change: number): Promise<void> {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, COLLECTIONS.users, email);
    const snapshot = await tx.get(ref);
    if (!snapshot.exists()) throw new Error(`${email} no longer has a profile.`);
    const balance = userProfileSchema.parse(snapshot.data()).Coins;
    if (balance + change < 0) throw new Error(`${email} has only ${balance.toLocaleString('en-IN')} coins, so you can remove at most that many.`);
    tx.update(ref, { Coins: balance + change });
  });
}

/* Questions: bulk delete */

const BATCH_LIMIT = 450;

export async function deleteQuestions(collectionId: string, ids: string[]): Promise<void> {
  for (let i = 0; i < ids.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    for (const id of ids.slice(i, i + BATCH_LIMIT)) batch.delete(doc(db, collectionId, id));
    await batch.commit();
  }
}

/** Adds many questions at once. With `replaceExisting`, the bank's current questions are deleted first. */
export async function importQuestions(collectionId: string, questions: QuestionDoc[], replaceExisting: boolean): Promise<void> {
  if (replaceExisting) {
    const existing = await getDocs(collection(db, collectionId));
    await deleteQuestions(collectionId, existing.docs.map((d) => d.id));
  }
  for (let i = 0; i < questions.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    for (const question of questions.slice(i, i + BATCH_LIMIT)) batch.set(doc(collection(db, collectionId)), question);
    await batch.commit();
  }
}

/* Modes, levels and unlocks */

export async function listModes(): Promise<Mode[]> {
  const snapshot = await getDocs(collection(db, COLLECTIONS.modes));
  return parseDocs(snapshot.docs, modeSchema).sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export async function saveMode(mode: Omit<Mode, 'id'>, id?: string): Promise<void> {
  if (id) await setDoc(doc(db, COLLECTIONS.modes, id), mode);
  else await addDoc(collection(db, COLLECTIONS.modes), mode);
}

export async function deleteMode(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTIONS.modes, id));
}

export async function addStarterModes(): Promise<void> {
  const batch = writeBatch(db);
  for (const mode of STARTER_MODES) batch.set(doc(collection(db, COLLECTIONS.modes)), mode);
  await batch.commit();
}

/* Rewards and redemptions */

export { fetchRewardSettings } from '@/lib/api';

export async function saveRewardSettings(settings: RewardSettings): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.settings, REWARDS_DOC_ID), settings);
}

export async function listRedemptions(max = 500): Promise<Redemption[]> {
  const snapshot = await getDocs(query(collection(db, COLLECTIONS.redemptions), orderBy('createdAt', 'desc'), limit(max)));
  return parseDocs(snapshot.docs, redemptionSchema);
}

/** Approving takes the coins from the player's balance in the same transaction; rejecting leaves the balance alone. */
export async function reviewRedemption(redemption: Redemption, status: Exclude<RedemptionStatus, 'pending'>): Promise<void> {
  await runTransaction(db, async (tx) => {
    const ref = doc(db, COLLECTIONS.redemptions, redemption.id);
    const current = await tx.get(ref);
    if (!current.exists() || current.get('status') !== 'pending') throw new Error('Another admin already reviewed this request.');
    const review = { status, reviewedAt: serverTimestamp(), reviewedBy: auth.currentUser?.email ?? 'unknown' };
    if (status === 'approved') {
      const userRef = doc(db, COLLECTIONS.users, redemption.email);
      const userSnapshot = await tx.get(userRef);
      if (!userSnapshot.exists()) throw new Error(`${redemption.email} no longer has a profile.`);
      const user = userProfileSchema.parse(userSnapshot.data());
      if (user.Coins < redemption.coins) {
        throw new Error(`${user.Name ?? redemption.email} has ${user.Coins.toLocaleString('en-IN')} coins but asked for ${redemption.coins.toLocaleString('en-IN')}. Reject it instead.`);
      }
      tx.update(userRef, { Coins: user.Coins - redemption.coins, CoinsRedeemed: user.CoinsRedeemed + redemption.coins });
    }
    tx.update(ref, review);
  });
}

/* Content: Privacy Policy and Terms */

export async function saveLegalContent(content: Omit<LegalContent, 'updatedAt'>): Promise<void> {
  await setDoc(doc(db, COLLECTIONS.settings, CONTENT_DOC_ID), { ...content, updatedAt: serverTimestamp() });
}

/* Dashboard */

export async function countResults(): Promise<number> {
  const snapshot = await getCountFromServer(collection(db, COLLECTIONS.results));
  return snapshot.data().count;
}

/** Every game since `since` (oldest first), for the activity charts. */
export async function listResultsSince(since: Date): Promise<GameResult[]> {
  const snapshot = await getDocs(query(collection(db, COLLECTIONS.results), where('Created', '>=', since), orderBy('Created', 'asc')));
  return parseDocs(snapshot.docs, gameResultSchema);
}
