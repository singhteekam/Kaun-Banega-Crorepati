import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { logger } from 'firebase-functions';
import { defineSecret } from 'firebase-functions/params';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { decryptSensitive } from './crypto.js';

initializeApp();

export { sendOtp, verifyOtp } from './otp.js';
const db = getFirestore();

// PEM private key matching VITE_ENCRYPTION_PUBLIC_KEY (see scripts/generate-encryption-keys.js).
const ENCRYPTION_PRIVATE_KEY = defineSecret('ENCRYPTION_PRIVATE_KEY');

const ROLES = ['user', 'admin'];
const BATCH_SIZE = 500;
const STALE_TOKEN_CODES = new Set(['messaging/registration-token-not-registered', 'messaging/invalid-registration-token']);

function requireAdmin(request) {
  if (request.auth?.token.admin !== true) throw new HttpsError('permission-denied', 'Only admins can do that.');
  return request.auth.token.email;
}

function requireEmail(value) {
  if (typeof value !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
    throw new HttpsError('invalid-argument', 'Enter a valid e-mail address.');
  }
  return value.trim().toLowerCase();
}

async function authUserByEmail(email) {
  try {
    return await getAuth().getUserByEmail(email);
  } catch (error) {
    if (error.code === 'auth/user-not-found') return null;
    throw error;
  }
}

/** Gives or removes the admin role: sets the custom claim Firestore rules check, and mirrors it to Users/{email}.Role. */
export const setUserRole = onCall(async (request) => {
  const callerEmail = requireAdmin(request);
  const email = requireEmail(request.data?.email);
  const role = request.data?.role;
  if (!ROLES.includes(role)) throw new HttpsError('invalid-argument', 'Role must be "user" or "admin".');
  if (email === callerEmail && role !== 'admin') {
    throw new HttpsError('failed-precondition', 'You can’t remove your own admin role. Ask another admin to do it.');
  }

  const user = await authUserByEmail(email);
  if (!user) throw new HttpsError('failed-precondition', `${email} hasn’t signed in yet. Roles can be given after their first sign-in.`);

  await getAuth().setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: role === 'admin' });
  await db.collection('Users').doc(email).set({ Role: role }, { merge: true });
  logger.info('Role changed', { email, role, by: callerEmail });
  return { ok: true };
});

/** Deletes a player's sign-in account, profile and registered push devices. Their scores are kept. */
export const deleteUserAccount = onCall(async (request) => {
  const callerEmail = requireAdmin(request);
  const email = requireEmail(request.data?.email);
  if (email === callerEmail) throw new HttpsError('failed-precondition', 'You can’t delete your own account here.');

  const user = await authUserByEmail(email);
  if (user) await getAuth().deleteUser(user.uid);
  await db.recursiveDelete(db.collection('Users').doc(email));
  logger.info('User deleted', { email, by: callerEmail });
  return { ok: true };
});

/** Bans (disables the sign-in account and signs it out everywhere) or unbans a player; mirrors it to Users/{email}.Banned. */
export const setUserBanned = onCall(async (request) => {
  const callerEmail = requireAdmin(request);
  const email = requireEmail(request.data?.email);
  const banned = request.data?.banned;
  if (typeof banned !== 'boolean') throw new HttpsError('invalid-argument', 'Say whether to ban or unban the player.');
  if (email === callerEmail) throw new HttpsError('failed-precondition', 'You can’t ban your own account.');

  const user = await authUserByEmail(email);
  if (user) {
    await getAuth().updateUser(user.uid, { disabled: banned });
    if (banned) await getAuth().revokeRefreshTokens(user.uid);
  }
  await db.collection('Users').doc(email).set({ Banned: banned }, { merge: true });
  logger.info(banned ? 'User banned' : 'User unbanned', { email, by: callerEmail });
  return { ok: true };
});

// Prize ladder of the game (src/utils/data.ts) and the reward defaults (src/lib/types.ts → DEFAULT_REWARD_SETTINGS).
const PRIZES = [1000, 2000, 5000, 10000, 20000, 40000, 80000, 160000, 320000, 640000, 1250000, 2500000, 5000000, 10000000, 100000000, 500000000];
const DEFAULT_REWARDS = { coinsPerGame: 10, coinsPerCorrectAnswer: 5 };
const wholeOr = (value, fallback) => (Number.isInteger(value) && value >= 0 ? value : fallback);

/** Gives coins for every finished game of a signed-in, not-banned player, using the values in settings/rewards. */
export const awardCoins = onDocumentCreated('KBCResults/{resultId}', async (event) => {
  const snapshot = event.data;
  if (!snapshot) return;
  const { Email: email, Amount: amount } = snapshot.data();
  if (typeof email !== 'string' || typeof amount !== 'number') return;

  const userRef = db.collection('Users').doc(email);
  const [profile, settings] = await Promise.all([userRef.get(), db.collection('settings').doc('rewards').get()]);
  if (!profile.exists || profile.get('Banned') === true) return;

  const rewards = settings.data() ?? {};
  const correctAnswers = PRIZES.filter((prize) => prize <= amount).length;
  const coins =
    wholeOr(rewards.coinsPerGame, DEFAULT_REWARDS.coinsPerGame) +
    correctAnswers * wholeOr(rewards.coinsPerCorrectAnswer, DEFAULT_REWARDS.coinsPerCorrectAnswer);
  if (coins <= 0) return;

  const batch = db.batch();
  batch.update(userRef, { Coins: FieldValue.increment(coins), CoinsEarned: FieldValue.increment(coins) });
  batch.update(snapshot.ref, { Coins: coins });
  await batch.commit();
});

/** Delivers a notification queued by an admin to every opted-in device (or one player's devices). */
export const sendNotification = onDocumentCreated(
  { document: 'notifications/{notificationId}', secrets: [ENCRYPTION_PRIVATE_KEY] },
  async (event) => {
    const snapshot = event.data;
    if (!snapshot) return;
    const { title, body, link, target } = snapshot.data();
    const finish = (fields) => snapshot.ref.update({ ...fields, sentAt: FieldValue.serverTimestamp() });

    try {
      const devices =
        !target || target === 'all'
          ? await db.collectionGroup('devices').get()
          : await db.collection('Users').doc(target).collection('devices').get();

      const recipients = [];
      for (const device of devices.docs) {
        try {
          recipients.push({ ref: device.ref, token: decryptSensitive(device.get('token'), ENCRYPTION_PRIVATE_KEY.value()) });
        } catch (error) {
          logger.warn('Skipping a device token that could not be decrypted', { path: device.ref.path, error: String(error) });
        }
      }
      if (recipients.length === 0) {
        await finish({ status: 'failed', error: 'No devices have notifications turned on yet.' });
        return;
      }

      let successCount = 0;
      let failureCount = 0;
      const stale = [];
      for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
        const batch = recipients.slice(i, i + BATCH_SIZE);
        const response = await getMessaging().sendEachForMulticast({
          tokens: batch.map((r) => r.token),
          data: { title: String(title), body: String(body), link: String(link || '/home').toLowerCase() },
          webpush: { headers: { Urgency: 'high' } },
        });
        successCount += response.successCount;
        failureCount += response.failureCount;
        response.responses.forEach((result, index) => {
          if (!result.success && STALE_TOKEN_CODES.has(result.error?.code)) stale.push(batch[index].ref);
        });
      }
      await Promise.all(stale.map((ref) => ref.delete()));

      await finish({
        status: successCount > 0 ? 'sent' : 'failed',
        successCount,
        failureCount,
        ...(successCount === 0 ? { error: 'No device accepted the notification.' } : {}),
      });
    } catch (error) {
      logger.error('Notification failed', error);
      await finish({ status: 'failed', error: error instanceof Error ? error.message : String(error) });
    }
  }
);
