// Types for crypto.js, so the web app's tests can check that browser encryption round-trips through it.
export interface EncryptedValue {
  v: 1;
  alg: 'RSA-OAEP-256+A256GCM';
  key: string;
  iv: string;
  data: string;
}

export function decryptSensitive(value: EncryptedValue, privateKeyPem: string): string;
