import { z } from 'zod';

export const OTP_LENGTH = 6;
export const MIN_PASSWORD_LENGTH = 8;
/** Seconds before "Resend OTP" can be used again (the sendOtp function enforces the same limit). */
export const RESEND_COOLDOWN_SECONDS = 60;
export const INVALID_EMAIL_MESSAGE = 'Invalid email address';

export const signUpDetailsSchema = z
  .object({
    email: z.string().trim().toLowerCase().pipe(z.email(INVALID_EMAIL_MESSAGE)),
    password: z.string().min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`).max(128, 'Keep it under 128 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
export type SignUpDetails = z.infer<typeof signUpDetailsSchema>;

export const otpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, `Enter the ${OTP_LENGTH}-digit code from the email`),
});
export type OtpForm = z.infer<typeof otpSchema>;

export interface SignUpErrorToast {
  title: string;
  message: string;
  /** Seconds to wait before another code can be sent, when the server says so. */
  retryAfter?: number;
}

const TITLES: Record<string, string> = {
  'invalid-email': INVALID_EMAIL_MESSAGE,
  'email-in-use': 'Email already in use',
  'send-failed': 'Code not sent',
  cooldown: 'Please wait a moment',
  expired: 'Code expired',
  'wrong-otp': 'Wrong code',
  'too-many-attempts': 'Too many attempts',
  'weak-password': 'Password too short',
};

function readDetails(error: unknown): { reason?: string; retryAfter?: number } {
  if (typeof error !== 'object' || error === null || !('details' in error)) return {};
  const details = error.details;
  if (typeof details !== 'object' || details === null) return {};
  const reason = 'reason' in details && typeof details.reason === 'string' ? details.reason : undefined;
  const retryAfter = 'retryAfter' in details && typeof details.retryAfter === 'number' ? details.retryAfter : undefined;
  return { reason, retryAfter };
}

/** Turns an error from sendOtp / verifyOtp into the toast the player sees. */
export function describeSignUpError(error: unknown, fallbackTitle: string): SignUpErrorToast {
  const { reason, retryAfter } = readDetails(error);
  const title = reason ? TITLES[reason] : undefined;
  if (title && error instanceof Error) return { title, message: error.message, retryAfter };

  const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : '';
  if (code.endsWith('unavailable') || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return { title: fallbackTitle, message: 'You seem to be offline. Check your connection and try again.' };
  }
  if (code.endsWith('not-found') || code.endsWith('internal')) {
    return { title: fallbackTitle, message: 'Email sign up is not available right now. Please try again later.' };
  }
  return { title: fallbackTitle, message: 'Something went wrong. Please try again.' };
}
