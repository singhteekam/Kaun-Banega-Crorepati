import { z } from 'zod';

// Vite only exposes variables prefixed with VITE_ to the browser, through import.meta.env.
// Every name here must match .env.example exactly.
export const FIREBASE_ENV_KEYS = {
  apiKey: 'VITE_FIREBASE_API_KEY',
  authDomain: 'VITE_FIREBASE_AUTH_DOMAIN',
  projectId: 'VITE_FIREBASE_PROJECT_ID',
  storageBucket: 'VITE_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'VITE_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'VITE_FIREBASE_APP_ID',
} as const;

type FirebaseConfigKey = keyof typeof FIREBASE_ENV_KEYS;

// Trims spaces and stray surrounding quotes (e.g. KEY=" abc ") so copy-paste mistakes don't break the config.
const envValue = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim().replace(/^(['"])(.*)\1$/, '$2').trim() : value),
  z.string().min(1)
);

const firebaseConfigSchema = z.object({
  apiKey: envValue,
  authDomain: envValue,
  projectId: envValue,
  storageBucket: envValue.optional(),
  messagingSenderId: envValue.optional(),
  appId: envValue,
});

export type FirebaseConfig = z.infer<typeof firebaseConfigSchema>;

export type FirebaseConfigResult =
  | { success: true; config: FirebaseConfig }
  | { success: false; missing: string[] };

export function parseFirebaseConfig(env: Record<string, unknown>): FirebaseConfigResult {
  const raw = Object.fromEntries(
    Object.entries(FIREBASE_ENV_KEYS).map(([field, envName]) => {
      const value = env[envName];
      // Optional values left empty in .env should not count as invalid.
      return [field, typeof value === 'string' && value.trim() === '' ? undefined : value];
    })
  );
  const result = firebaseConfigSchema.safeParse(raw);
  if (result.success) return { success: true, config: result.data };

  const missing = [
    ...new Set(result.error.issues.map((issue) => FIREBASE_ENV_KEYS[issue.path[0] as FirebaseConfigKey])),
  ];
  return { success: false, missing };
}

export const firebaseConfigResult = parseFirebaseConfig(import.meta.env);

/**
 * Web push needs the FCM web push certificate (Project settings -> Cloud Messaging -> Web Push certificates)
 * and the public half of the key pair that encrypts device tokens (functions/scripts/generate-encryption-keys.js).
 */
export interface PushConfig {
  vapidKey: string;
  encryptionPublicKey: string;
}

export function parsePushConfig(env: Record<string, unknown>): PushConfig | null {
  const result = z
    .object({ vapidKey: envValue, encryptionPublicKey: envValue })
    .safeParse({ vapidKey: env.VITE_FIREBASE_VAPID_KEY, encryptionPublicKey: env.VITE_ENCRYPTION_PUBLIC_KEY });
  return result.success ? result.data : null;
}

export const pushConfig = parsePushConfig(import.meta.env);
