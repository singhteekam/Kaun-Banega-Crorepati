import { deleteToken, getMessaging, getToken, isSupported } from 'firebase/messaging';
import { deleteDevice, saveDevice } from '@/lib/api';
import { encryptSensitive, importPublicKey, sha256Hex } from '@/lib/crypto';
import { pushConfig } from '@/lib/env';
import { app } from '@/lib/firebase';

// Web push through Firebase Cloud Messaging. public/firebase-messaging-sw.js shows the notifications;
// the sendNotification Cloud Function (functions/index.js) delivers what admins write to "notifications".

const SW_URL = '/firebase-messaging-sw.js';
const DEVICE_KEY = 'pushDeviceHash';

export type PushAvailability = 'ready' | 'unsupported' | 'not-configured' | 'blocked';

export async function pushAvailability(): Promise<PushAvailability> {
  if (!pushConfig) return 'not-configured';
  if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) return 'unsupported';
  if (!(await isSupported().catch(() => false))) return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return 'ready';
}

/** True when this browser already registered a token for the current user. */
export const isPushEnabled = () =>
  typeof Notification !== 'undefined' && Notification.permission === 'granted' && localStorage.getItem(DEVICE_KEY) !== null;

async function registration() {
  return navigator.serviceWorker.register(SW_URL, { scope: '/firebase-cloud-messaging-push-scope' });
}

/** Asks for permission, gets an FCM token and stores it encrypted for this user. */
export async function enablePush(email: string): Promise<void> {
  if (!pushConfig) throw new Error('Push notifications are not configured for this site.');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notifications are blocked. Allow them in your browser’s site settings, then try again.');
  }
  const token = await getToken(getMessaging(app), {
    vapidKey: pushConfig.vapidKey,
    serviceWorkerRegistration: await registration(),
  });
  const [hash, publicKey] = await Promise.all([sha256Hex(token), importPublicKey(pushConfig.encryptionPublicKey)]);
  await saveDevice(email, hash, await encryptSensitive(token, publicKey));
  localStorage.setItem(DEVICE_KEY, hash);
}

export async function disablePush(email: string): Promise<void> {
  const hash = localStorage.getItem(DEVICE_KEY);
  await deleteToken(getMessaging(app)).catch(() => false);
  if (hash) await deleteDevice(email, hash);
  localStorage.removeItem(DEVICE_KEY);
}

export interface ForegroundMessage {
  title: string;
  body: string;
  link?: string;
}

/** While the app is open and focused the service worker forwards pushes here instead of showing them. */
export function onForegroundMessage(handler: (message: ForegroundMessage) => void): () => void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return () => undefined;
  const listener = (event: MessageEvent) => {
    const data: unknown = event.data;
    if (!data || typeof data !== 'object' || !('type' in data) || data.type !== 'push-notification') return;
    const message = 'message' in data ? (data.message as Partial<ForegroundMessage>) : {};
    handler({ title: message.title ?? 'Brain Quiz', body: message.body ?? '', link: message.link });
  };
  navigator.serviceWorker.addEventListener('message', listener);
  navigator.serviceWorker.startMessages();
  return () => navigator.serviceWorker.removeEventListener('message', listener);
}
