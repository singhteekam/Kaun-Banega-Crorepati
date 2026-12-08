// Sensitive values (device tokens, any credential) are encrypted in the browser before they reach Firestore.
// Hybrid scheme: a fresh AES-256-GCM key encrypts the value and RSA-OAEP (SHA-256) wraps that key with the
// deployment's public key. Only the Cloud Functions hold the private key, so the browser can encrypt but never
// decrypt, and a leaked Firestore export reveals nothing. Passwords are never stored: Firebase Auth handles sign-in.

const ALGORITHM = 'RSA-OAEP-256+A256GCM';

export interface EncryptedValue {
  v: 1;
  alg: typeof ALGORITHM;
  key: string;
  iv: string;
  data: string;
}

const toBase64 = (bytes: ArrayBuffer | Uint8Array) => {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (const byte of view) binary += String.fromCharCode(byte);
  return btoa(binary);
};

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (c) => c.charCodeAt(0));

/** Accepts a base64 SPKI key with or without the PEM header and line breaks. */
export function importPublicKey(spki: string): Promise<CryptoKey> {
  const body = spki.replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s+/g, '');
  return crypto.subtle.importKey('spki', fromBase64(body), { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
}

export async function encryptSensitive(plaintext: string, publicKey: CryptoKey): Promise<EncryptedValue> {
  const aesKey = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, new TextEncoder().encode(plaintext));
  const rawKey = await crypto.subtle.exportKey('raw', aesKey);
  const wrapped = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, publicKey, rawKey);
  return { v: 1, alg: ALGORITHM, key: toBase64(wrapped), iv: toBase64(iv), data: toBase64(data) };
}

/** SHA-256 hex digest, used as a stable document id that does not reveal the value. */
export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
