import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { defineInt, defineSecret, defineString } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import nodemailer from 'nodemailer';

// Sender and SMTP settings: plain values in functions/.env, the password as a Cloud Secret (see README → Email sign up).
// They only exist on the server; the browser never sees them.
const SMTP_HOST = defineString('SMTP_HOST');
const SMTP_PORT = defineInt('SMTP_PORT', { default: 465 });
const SMTP_USER = defineString('SMTP_USER');
const SMTP_PASSWORD = defineSecret('SMTP_PASSWORD');
const OTP_SENDER_EMAIL = defineString('OTP_SENDER_EMAIL');

const OTP_COLLECTION = 'emailOtps';
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

/** Every error carries a `reason` the app turns into the right toast. */
const fail = (code, reason, message, extra = {}) => new HttpsError(code, message, { reason, ...extra });

function readEmail(value) {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) {
    throw fail('invalid-argument', 'invalid-email', 'Invalid email address');
  }
  return email;
}

async function emailInUse(email) {
  try {
    await getAuth().getUserByEmail(email);
    return true;
  } catch (error) {
    if (error.code === 'auth/user-not-found') return false;
    throw error;
  }
}

const hashOtp = (otp, salt) => createHash('sha256').update(`${salt}:${otp}`).digest('hex');

function otpMatches(otp, salt, expectedHash) {
  const actual = Buffer.from(hashOtp(otp, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

async function sendOtpEmail(to, otp) {
  const port = SMTP_PORT.value();
  const transport = nodemailer.createTransport({
    host: SMTP_HOST.value(),
    port,
    secure: port === 465,
    auth: { user: SMTP_USER.value(), pass: SMTP_PASSWORD.value() },
  });
  await transport.sendMail({
    from: `Brain Quiz <${OTP_SENDER_EMAIL.value()}>`,
    to,
    subject: `${otp} is your Brain Quiz code`,
    text: `Your Brain Quiz sign-up code is ${otp}.\n\nIt expires in 10 minutes. If you did not ask for it, you can ignore this email.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:420px;margin:auto;padding:24px">
      <h2 style="margin:0 0 8px">Your Brain Quiz code</h2>
      <p style="margin:0 0 16px;color:#555">Enter this code to finish creating your account.</p>
      <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:0 0 16px">${otp}</p>
      <p style="margin:0;color:#777;font-size:14px">It expires in 10 minutes. If you did not ask for it, you can ignore this email.</p>
    </div>`,
  });
}

/** Emails a 6-digit code to a new player. Only a salted hash is stored; a new code can be sent once a minute. */
export const sendOtp = onCall({ secrets: [SMTP_PASSWORD] }, async (request) => {
  const email = readEmail(request.data?.email);
  if (await emailInUse(email)) {
    throw fail('already-exists', 'email-in-use', 'This email is already in use. Sign in instead, or use another email.');
  }

  const db = getFirestore();
  const ref = db.collection(OTP_COLLECTION).doc(email);
  const otp = String(randomInt(0, 1_000_000)).padStart(6, '0');
  const salt = randomBytes(16).toString('hex');
  const now = Date.now();

  await db.runTransaction(async (tx) => {
    const previous = await tx.get(ref);
    const sentAt = previous.get('sentAt');
    if (sentAt instanceof Timestamp && now - sentAt.toMillis() < RESEND_COOLDOWN_MS) {
      const retryAfter = Math.ceil((RESEND_COOLDOWN_MS - (now - sentAt.toMillis())) / 1000);
      throw fail('resource-exhausted', 'cooldown', `Please wait ${retryAfter} seconds before asking for a new code.`, { retryAfter });
    }
    tx.set(ref, {
      hash: hashOtp(otp, salt),
      salt,
      attempts: 0,
      sentAt: Timestamp.fromMillis(now),
      expiresAt: Timestamp.fromMillis(now + OTP_TTL_MS),
    });
  });

  try {
    await sendOtpEmail(email, otp);
  } catch (error) {
    logger.error('OTP email failed', { email, error: String(error) });
    await ref.delete();
    throw fail('unavailable', 'send-failed', 'We could not send the code. Check the email address and try again in a minute.');
  }
  return { ok: true, expiresInSeconds: OTP_TTL_MS / 1000, resendInSeconds: RESEND_COOLDOWN_MS / 1000 };
});

/** Checks the code (5 tries, 10 minutes) and creates the Firebase Auth account with the chosen password. */
export const verifyOtp = onCall(async (request) => {
  const email = readEmail(request.data?.email);
  const otp = request.data?.otp;
  const password = request.data?.password;
  if (typeof otp !== 'string' || !/^\d{6}$/.test(otp)) {
    throw fail('invalid-argument', 'wrong-otp', 'Enter the 6-digit code from the email.');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH || password.length > MAX_PASSWORD_LENGTH) {
    throw fail('invalid-argument', 'weak-password', 'Password must be at least 8 characters.');
  }

  const db = getFirestore();
  const ref = db.collection(OTP_COLLECTION).doc(email);
  // The transaction records a wrong attempt before the error is thrown, so it always counts.
  const outcome = await db.runTransaction(async (tx) => {
    const snapshot = await tx.get(ref);
    if (!snapshot.exists) return { status: 'missing' };
    const { hash, salt, attempts, expiresAt } = snapshot.data();
    if (expiresAt.toMillis() < Date.now()) {
      tx.delete(ref);
      return { status: 'expired' };
    }
    if (attempts >= MAX_ATTEMPTS) return { status: 'locked' };
    if (!otpMatches(otp, salt, hash)) {
      tx.update(ref, { attempts: attempts + 1 });
      return { status: 'wrong', left: MAX_ATTEMPTS - attempts - 1 };
    }
    return { status: 'ok' };
  });

  switch (outcome.status) {
    case 'missing':
      throw fail('not-found', 'expired', 'No active code for this email. Tap Resend OTP to get a new one.');
    case 'expired':
      throw fail('deadline-exceeded', 'expired', 'This code has expired. Tap Resend OTP to get a new one.');
    case 'locked':
      throw fail('resource-exhausted', 'too-many-attempts', 'Too many wrong codes. Tap Resend OTP to get a new one.');
    case 'wrong':
      throw fail(
        'invalid-argument',
        outcome.left > 0 ? 'wrong-otp' : 'too-many-attempts',
        outcome.left > 0
          ? `That code is not right. ${outcome.left} ${outcome.left === 1 ? 'try' : 'tries'} left.`
          : 'Too many wrong codes. Tap Resend OTP to get a new one.'
      );
  }

  try {
    await getAuth().createUser({ email, password, emailVerified: true, displayName: email.split('@')[0] });
  } catch (error) {
    if (error.code === 'auth/email-already-exists') {
      await ref.delete();
      throw fail('already-exists', 'email-in-use', 'This email is already in use. Sign in instead, or use another email.');
    }
    if (error.code === 'auth/invalid-password') {
      throw fail('invalid-argument', 'weak-password', 'Password must be at least 8 characters.');
    }
    throw error;
  }
  await ref.delete();
  logger.info('Account created with email sign up', { email });
  return { ok: true };
});
