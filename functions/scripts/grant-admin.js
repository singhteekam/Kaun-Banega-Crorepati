// Gives the first admin their role (after that, admins manage roles from /admin → Users).
//   gcloud auth application-default login
//   GOOGLE_CLOUD_PROJECT=<your-project-id> node scripts/grant-admin.js you@example.com
// The person must have signed in to Brain Quiz once. They need to sign out and in again to pick up the role.
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  process.stderr.write('Usage: node scripts/grant-admin.js <email>\n');
  process.exit(1);
}

initializeApp();
const user = await getAuth().getUserByEmail(email);
await getAuth().setCustomUserClaims(user.uid, { ...(user.customClaims ?? {}), admin: true });
await getFirestore().collection('Users').doc(email).set({ Role: 'admin' }, { merge: true });
process.stdout.write(`${email} is now an admin. Ask them to sign out and sign in again.\n`);
