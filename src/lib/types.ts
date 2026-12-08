import { z } from 'zod';

// Firestore Timestamps (or anything with toDate) become Dates; missing values stay undefined.
const timestamp = z.preprocess((value) => {
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return (value.toDate as () => Date)();
  }
  return value;
}, z.date().optional());

/** One question document of a category collection ("KBC" or "KBC-Category-…"). */
export const questionDocSchema = z.object({
  question: z.string(),
  option1: z.string(),
  option2: z.string(),
  option3: z.string(),
  option4: z.string(),
  answer: z.string(),
  ff1: z.string(),
  ff2: z.string(),
  ff3: z.string(),
  ff4: z.string(),
  ap1: z.number().int(),
  ap2: z.number().int(),
  ap3: z.number().int(),
  ap4: z.number().int(),
});
export type QuestionDoc = z.infer<typeof questionDocSchema>;
export type Question = QuestionDoc & { id: string };

/** A "KBCResults" document: one finished game. */
export const gameResultSchema = z.object({
  Name: z.string().nullable().catch('Player'),
  Email: z.string().nullable().catch(null),
  PhotoURL: z.string().nullable().optional(),
  Amount: z.number(),
  Category: z.string().catch('KBC'),
  Date: z.string(),
  Time: z.string(),
  Created: timestamp,
});
export type GameResult = z.infer<typeof gameResultSchema> & { id: string };

export const ROLES = ['user', 'admin'] as const;
export type Role = (typeof ROLES)[number];

/** A "Users" document, keyed by e-mail. Role mirrors the admin custom claim (set by the setUserRole function). */
export const userProfileSchema = z.object({
  Name: z.string().nullable().catch(null),
  Email: z.string(),
  PhotoURL: z.string().nullable().optional(),
  Uid: z.string().optional(),
  Role: z.enum(ROLES).catch('user'),
  'SignIn time': timestamp,
});
export type UserProfile = z.infer<typeof userProfileSchema> & { id: string };

export const categorySchema = z.object({
  name: z.string(),
  description: z.string().catch(''),
  order: z.number().catch(0),
  active: z.boolean().catch(true),
});
/** A playable category. Its id is the Firestore collection holding its questions. */
export type Category = z.infer<typeof categorySchema> & { id: string };

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
export const quizSchema = z.object({
  title: z.string(),
  description: z.string().catch(''),
  category: z.string(),
  difficulty: z.enum(DIFFICULTIES).catch('Medium'),
  featured: z.boolean().catch(false),
  active: z.boolean().catch(true),
});
/** A curated quiz shown on the home page; it plays the questions of its category. */
export type Quiz = z.infer<typeof quizSchema> & { id: string };

export const NOTIFICATION_STATUSES = ['queued', 'sent', 'failed'] as const;
export const notificationSchema = z.object({
  title: z.string(),
  body: z.string(),
  link: z.string().catch(''),
  target: z.string().catch('all'),
  status: z.enum(NOTIFICATION_STATUSES).catch('queued'),
  successCount: z.number().catch(0),
  failureCount: z.number().catch(0),
  error: z.string().optional(),
  createdBy: z.string().catch(''),
  createdAt: timestamp,
});
export type PushNotification = z.infer<typeof notificationSchema> & { id: string };

export const feedbackSchema = z.object({
  Feedback: z.string(),
  'Any Recommendation': z.string().catch(''),
  Created: z.string().catch(''),
  Name: z.string().nullable().catch('Guest user'),
  Email: z.string().nullable().catch('Guest user'),
  Status: z.enum(['new', 'resolved']).catch('new'),
});
export type Feedback = z.infer<typeof feedbackSchema> & { id: string };

/** The single "settings/app" document admins edit. */
export const appSettingsSchema = z.object({
  announcementActive: z.boolean().catch(false),
  announcementTitle: z.string().catch(''),
  announcementMessage: z.string().catch(''),
  dailyChallengeEnabled: z.boolean().catch(true),
});
export type AppSettings = z.infer<typeof appSettingsSchema>;

export const DEFAULT_APP_SETTINGS: AppSettings = {
  announcementActive: false,
  announcementTitle: '',
  announcementMessage: '',
  dailyChallengeEnabled: true,
};
