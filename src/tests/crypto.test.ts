// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { decryptSensitive } from '../../functions/crypto.js';
import { encryptSensitive, importPublicKey, sha256Hex } from '@/lib/crypto';

const toBase64 = (buffer: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));

async function keyPair() {
  const pair = await crypto.subtle.generateKey(
    { name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
    true,
    ['encrypt', 'decrypt']
  );
  const spki = toBase64(await crypto.subtle.exportKey('spki', pair.publicKey));
  const pkcs8 = toBase64(await crypto.subtle.exportKey('pkcs8', pair.privateKey));
  const pem = `-----BEGIN PRIVATE KEY-----\n${pkcs8.match(/.{1,64}/g)?.join('\n')}\n-----END PRIVATE KEY-----\n`;
  return { spki, pem };
}

describe('sensitive value encryption', () => {
  it('encrypts in the browser so only the Cloud Function can read it', async () => {
    const { spki, pem } = await keyPair();
    const token = 'fcm-device-token:APA91bH-example-token-value';
    const encrypted = await encryptSensitive(token, await importPublicKey(spki));

    expect(JSON.stringify(encrypted)).not.toContain(token);
    expect(encrypted.alg).toBe('RSA-OAEP-256+A256GCM');
    expect(decryptSensitive(encrypted, pem)).toBe(token);
  });

  it('uses a fresh key and IV for every value', async () => {
    const { spki } = await keyPair();
    const key = await importPublicKey(spki);
    const [a, b] = await Promise.all([encryptSensitive('same', key), encryptSensitive('same', key)]);
    expect(a.data).not.toBe(b.data);
    expect(a.iv).not.toBe(b.iv);
  });

  it('hashes tokens into stable, non-reversible ids', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});
