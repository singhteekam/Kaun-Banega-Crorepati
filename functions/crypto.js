import { constants, createDecipheriv, privateDecrypt } from 'node:crypto';

// Decrypts values written by src/lib/crypto.ts: an AES-256-GCM payload whose key is wrapped with RSA-OAEP (SHA-256).
// WebCrypto appends the 16-byte GCM auth tag to the ciphertext.
const ALGORITHM = 'RSA-OAEP-256+A256GCM';
const TAG_BYTES = 16;

export function decryptSensitive(value, privateKeyPem) {
  if (!value || value.v !== 1 || value.alg !== ALGORITHM) throw new Error('Unsupported encrypted value');
  const aesKey = privateDecrypt(
    { key: privateKeyPem, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
    Buffer.from(value.key, 'base64')
  );
  const data = Buffer.from(value.data, 'base64');
  const decipher = createDecipheriv('aes-256-gcm', aesKey, Buffer.from(value.iv, 'base64'));
  decipher.setAuthTag(data.subarray(data.length - TAG_BYTES));
  return Buffer.concat([decipher.update(data.subarray(0, data.length - TAG_BYTES)), decipher.final()]).toString('utf8');
}
