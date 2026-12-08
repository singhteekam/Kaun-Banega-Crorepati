import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { COLLECTIONS, fetchRecentResults, parseDocs, SETTINGS_DOC_ID } from '@/lib/api';
import { CATEGORY_PREFIX, DEFAULT_CATEGORIES } from '@/lib/categories';
import { db, functions } from '@/lib/firebase';
import { localDate, localTime } from '@/lib/stats';
import {
  categorySchema,
  feedbackSchema,
  notificationSchema,
  questionDocSchema,
  quizSchema,
  userProfileSchema,
  type AppSettings,
  type Category,
  type Feedback,
  type GameResult,
  type PushNotification,
  type Question,
  type QuestionDoc,
  type Quiz,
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
