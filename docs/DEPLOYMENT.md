# Deploying to Firebase Hosting

The app deploys to Firebase Hosting on the free **Spark** plan. The Firebase project is set in `.firebaserc`.

`firebase.json` deploys to the hosting target `app`, and `.firebaserc` maps it to one site. This keeps the deploy off any other sites in the same project. To use a different site, run `firebase target:apply hosting app <your-site-id>`.

Run every command from the project root, on the machine that has `.env.local` (the Firebase web config is baked into the build).

## One-time setup

1. Install the Firebase CLI and log in with the Google account that owns the project:

   ```powershell
   npm install -g firebase-tools
   firebase login
   ```

2. In the [Firebase console](https://console.firebase.google.com) for your project:
   - **Authentication → Sign-in method:** enable **Google**.
   - **Firestore Database:** create a database. The deploy needs it to publish the security rules.
   - **Authentication → Settings → Authorized domains:** confirm `<your-project-id>.web.app` and `<your-project-id>.firebaseapp.com` are listed (they usually are). Add any custom domain you use.

## Deploy

```powershell
npm run deploy
```

This runs `vite build`, then `firebase deploy --only hosting,firestore:rules`. It does not touch Cloud Functions, so it works on Spark. The live address is printed at the end: `https://<your-site-id>.web.app`.

If the site is not the project's default site, add `<your-site-id>.web.app` under Authentication → Settings → Authorized domains, or Google sign-in fails there.

## Check it

- Open the site and refresh on a deep link such as `/home`. It should load, not show a 404.
- Try Google sign-in and a guest game.

## What needs the Blaze plan

Cloud Functions need the Blaze plan. Until you upgrade and run `cd functions && npm run deploy`, these do not work:

- Email sign up with a one-time code
- Admin actions: change role, ban, delete account

Google sign-in, guest play, quizzes, the leaderboard and everything else that reads and writes Firestore directly work on Spark.

## Troubleshooting

- **CLI can't find a project:** run `firebase use <your-project-id>`.
- **Firestore rules step fails:** the database does not exist yet. Create it in the console (see setup step 2).
- **"Firebase config missing" screen on the live site:** `.env.local` was missing or incomplete when you built. Fix it and run `npm run deploy` again.
- **`auth/unauthorized-domain`:** add the domain under Authentication → Settings → Authorized domains.
