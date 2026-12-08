import { z } from 'zod';

// Firestore Timestamps (or anything with toDate) become Dates; missing values stay undefined.
const timestamp = z.preprocess((value) => {
  if (value && typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return (value.toDate as () => Date)();
  }
  return value;
}, z.date().optional());

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** One question document of a category collection ("KBC" or "KBC-Category-…"). Mode and difficulty are optional tags. */
export const questionDocSchema = z.object({
  mode: z.string().optional().catch(undefined),
  difficulty: z.enum(DIFFICULTIES).optional().catch(undefined),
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
  /** Coins the awardCoins function gave for this game. */
  Coins: z.number().optional().catch(undefined),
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
  /** Current balance; CoinsEarned and CoinsRedeemed are running totals. */
  Coins: z.number().catch(0),
  CoinsEarned: z.number().catch(0),
  CoinsRedeemed: z.number().catch(0),
  /** Mirrors the disabled sign-in account (set by the setUserBanned function). */
  Banned: z.boolean().catch(false),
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

/* Modes, levels and unlock rules */

export const UNLOCK_TYPES = ['free', 'gamesPlayed', 'coins', 'bestPrize'] as const;
export type UnlockType = (typeof UNLOCK_TYPES)[number];
export const MODE_DIFFICULTIES = ['Mixed', ...DIFFICULTIES] as const;

const unlockFields = {
  unlockType: z.enum(UNLOCK_TYPES).catch('free'),
  unlockValue: z.number().catch(0),
};

export const modeLevelSchema = z.object({ name: z.string(), ...unlockFields });
export type ModeLevel = z.infer<typeof modeLevelSchema>;

export const modeSchema = z.object({
  name: z.string(),
  description: z.string().catch(''),
  difficulty: z.enum(MODE_DIFFICULTIES).catch('Mixed'),
  questionsPerLevel: z.number().catch(16),
  secondsPerQuestion: z.number().catch(30),
  ...unlockFields,
  levels: z.array(modeLevelSchema).catch([]),
  order: z.number().catch(1),
  active: z.boolean().catch(true),
});
/** A way to play (Classic, Quick Fire…), its levels and what unlocks them. */
export type Mode = z.infer<typeof modeSchema> & { id: string };

/* Coins and rewards */

/** The "settings/rewards" document. functions/index.js (awardCoins) reads the same fields and defaults. */
export const rewardSettingsSchema = z.object({
  coinsPerGame: z.number().catch(10),
  coinsPerCorrectAnswer: z.number().catch(5),
  redeemThreshold: z.number().catch(500),
});
export type RewardSettings = z.infer<typeof rewardSettingsSchema>;
export const DEFAULT_REWARD_SETTINGS: RewardSettings = { coinsPerGame: 10, coinsPerCorrectAnswer: 5, redeemThreshold: 500 };

/** How a player can ask to receive a payout; stored as the request's "reward". */
export const REWARD_OPTIONS = ['UPI transfer', 'Amazon gift card', 'Google Play gift card'] as const;

export const REDEMPTION_STATUSES = ['pending', 'approved', 'rejected'] as const;
export type RedemptionStatus = (typeof REDEMPTION_STATUSES)[number];
export const redemptionSchema = z.object({
  email: z.string(),
  name: z.string().nullable().catch(null),
  coins: z.number(),
  reward: z.string().catch('Coin payout'),
  status: z.enum(REDEMPTION_STATUSES).catch('pending'),
  createdAt: timestamp,
  reviewedAt: timestamp,
  reviewedBy: z.string().optional().catch(undefined),
});
/** A player's request to cash in coins, approved or rejected by an admin. */
export type Redemption = z.infer<typeof redemptionSchema> & { id: string };

/* Activity log and in-app content */

export const adminActivitySchema = z.object({
  actor: z.string(),
  action: z.string(),
  detail: z.string().catch(''),
  createdAt: timestamp,
});
/** One admin change, written after every successful admin write. */
export type AdminActivity = z.infer<typeof adminActivitySchema> & { id: string };

/** The "settings/content" document: Privacy Policy and Terms shown on /privacy and /terms. */
export const legalContentSchema = z.object({
  privacyPolicy: z.string(),
  terms: z.string(),
  contactEmail: z.string(),
  updatedAt: timestamp,
});
export type LegalContent = z.infer<typeof legalContentSchema>;
