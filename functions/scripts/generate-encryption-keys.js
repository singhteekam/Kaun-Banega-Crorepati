// Creates the RSA key pair used to encrypt sensitive values (push tokens) before they are stored in Firestore.
//   node scripts/generate-encryption-keys.js
// 1. Put the printed public key in .env.local as VITE_ENCRYPTION_PUBLIC_KEY.
// 2. Store the private key as a secret:  firebase functions:secrets:set ENCRYPTION_PRIVATE_KEY --data-file encryption-private-key.pem
// 3. Delete encryption-private-key.pem. Never commit it or put it in the web app.
import { generateKeyPairSync } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 3072,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
});

writeFileSync('encryption-private-key.pem', privateKey, { mode: 0o600 });
const publicBase64 = publicKey.replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s+/g, '');

process.stdout.write(
  `VITE_ENCRYPTION_PUBLIC_KEY=${publicBase64}\n\n` +
    'Private key written to encryption-private-key.pem. Store it with:\n' +
    '  firebase functions:secrets:set ENCRYPTION_PRIVATE_KEY --data-file encryption-private-key.pem\n' +
    'then delete the file.\n'
);
