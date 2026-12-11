# Brain Quiz

A quiz game for the browser: pick a category, answer questions against the clock, win coins and climb the leaderboard. Players sign in with Google (or sign up with email and a one-time code) to keep their results; guests can play without an account. Admins manage players, questions, modes, rewards and in-app content from the admin panel at `/admin`.

Built with React + Vite, TypeScript, Tailwind CSS, Zustand, Zod, React Hook Form, Recharts, Motion and Firebase (Auth, Firestore, Cloud Functions, Cloud Messaging, Hosting).

## Contents

- [Quick start](#quick-start)
- [Firebase setup](#firebase-setup)
- [Email sign up (OTP)](#email-sign-up-otp)
- [Signing in to the admin panel](#signing-in-to-the-admin-panel)
- [What the admin panel does](#what-the-admin-panel-does)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Deploying](#deploying)
- [Troubleshooting](#troubleshooting)
- [Contact](#contact)

## Quick start

Requirements: Node.js 20 or newer, and a Firebase project (see below).

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase values
npm run dev                  # http://127.0.0.1:3000
```

If the Firebase values are missing, the app shows a screen listing exactly which ones to add.

### Environment variables

Put these in `.env.local` at the project root (next to `vite.config.ts`). Never commit that file.

| Variable | Required | Where to find it |
| --- | --- | --- |
| `VITE_FIREBASE_API_KEY` | Yes | Firebase console → Project settings → General → Your apps → Web app config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | Same place |
| `VITE_FIREBASE_PROJECT_ID` | Yes | Same place |
| `VITE_FIREBASE_APP_ID` | Yes | Same place |
| `VITE_FIREBASE_STORAGE_BUCKET` | No | Same place |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | No | Same place (needed for push notifications) |
| `VITE_FIREBASE_VAPID_KEY` | No | Project settings → Cloud Messaging → Web Push certificates (push only) |
| `VITE_ENCRYPTION_PUBLIC_KEY` | No | Printed by `npm run generate-keys` in `functions/` (push only) |

Push notifications stay switched off until the last two are set; everything else works without them.

## Firebase setup

1. Create a project in the [Firebase console](https://console.firebase.google.com) and add a **Web app**. Copy its config into `.env.local`.
2. **Authentication → Sign-in method:** enable **Google** and **Email/Password** (needed for [email sign up](#email-sign-up-otp)).
3. **Authentication → Settings → Authorized domains:** make sure `localhost` and `127.0.0.1` are listed for local development, plus your hosting domain.
4. **Firestore Database:** create a database.
5. Install the [Firebase CLI](https://firebase.google.com/docs/cli) (`npm install -g firebase-tools`), run `firebase login` and `firebase use --add` to pick your project.
6. Deploy the security rules and Cloud Functions (the functions need the Blaze plan):

   ```bash
   cd functions
   npm install
   npm run deploy        # firebase deploy --only functions,firestore:rules
   ```

The Cloud Functions handle the work the browser is not trusted to do: setting admin roles (`setUserRole`), banning players (`setUserBanned`), deleting accounts (`deleteUserAccount`), awarding coins after a game (`awardCoins`), sending push notifications (`sendNotification`) and email sign up (`sendOtp`, `verifyOtp`).

## Email sign up (OTP)

The **Sign up with email** link on the sign-in page opens `/sign-up`. The player enters an email and a password, gets a 6-digit code by email, and enters it to create the account. Then they are signed in and sent to the home page.

How it works:

- `sendOtp` checks the email is not already registered, then emails a new code. Only a salted SHA-256 hash of the code is stored, in the Firestore `emailOtps/{email}` document. Browsers cannot read or write that collection.
- A code expires after **10 minutes** and allows **5 wrong tries**. A new code can be sent once every **60 seconds**.
- `verifyOtp` checks the code, then creates the Firebase Auth account (email marked as verified) with the chosen password.

The sender address and SMTP login are set only in the Cloud Functions configuration. They are never sent to the browser.

### Set up the sender email (one time)

1. Pick the mailbox that sends the codes, and get its SMTP details. Gmail example: host `smtp.gmail.com`, port `465`, user `quiz.sender@gmail.com`, and an **App password** (Google Account → Security → 2-Step Verification → App passwords). Your normal Gmail password will not work.
2. Create `functions/.env` with the non-secret values. Git already ignores this file.

   ```bash
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_USER=quiz.sender@gmail.com
   OTP_SENDER_EMAIL=quiz.sender@gmail.com
   ```

   Use port `465` for SSL. Port `587` (STARTTLS) also works. `OTP_SENDER_EMAIL` is the From address and is usually the same as `SMTP_USER`.

3. Store the SMTP password as a Cloud Secret. It is never written to a file:

   ```bash
   cd functions
   firebase functions:secrets:set SMTP_PASSWORD
   ```

   Paste the App password when asked.

4. Turn on **Email/Password** in Authentication → Sign-in method, if you have not already.

### Deploy

```bash
cd functions
npm install            # installs nodemailer
npm run deploy         # functions + Firestore rules (rules block browser access to emailOtps)
```

To change the sender later, edit `functions/.env` (or run `firebase functions:secrets:set SMTP_PASSWORD` again), then deploy again.

Optional: in the Firestore console, add a **TTL policy** on collection `emailOtps`, field `expiresAt`. Firestore then deletes codes nobody used.

### Optional: push notifications

```bash
cd functions
npm run generate-keys
```

Follow the printed steps: put `VITE_ENCRYPTION_PUBLIC_KEY` in `.env.local`, store the private key as the `ENCRYPTION_PRIVATE_KEY` secret, then delete the `.pem` file. Add `VITE_FIREBASE_VAPID_KEY` from the console as well.

## Signing in to the admin panel

There is no separate admin password. Admins sign in with Google like any player; what makes them an admin is an **`admin` custom claim** on their Firebase account. Firestore security rules check the same claim, so the data is protected even if someone opens the admin pages directly.

### 1. Make the first admin (one time)

1. Open the app and **sign in with Google** once using the account that should become admin (Firebase only knows accounts that have signed in).
2. On your computer, give your Google Cloud credentials to the script and run it from the `functions` folder:

   ```bash
   gcloud auth application-default login
   cd functions
   npm install
   GOOGLE_CLOUD_PROJECT=<your-project-id> npm run grant-admin -- you@example.com
   ```

   On Windows PowerShell set the variable first: `$env:GOOGLE_CLOUD_PROJECT="<your-project-id>"; npm run grant-admin -- you@example.com`

   Instead of `gcloud`, you can download a service-account key (Project settings → Service accounts → Generate new private key) and point `GOOGLE_APPLICATION_CREDENTIALS` at it. Keep that file out of the repository.

3. The script prints `you@example.com is now an admin`.

### 2. Open the panel

1. Reload the app (or sign out and sign in again) so your account picks up the new role.
2. Go to **`/admin`** — for example `http://127.0.0.1:3000/admin` — or click **Admin** in the header (it only appears for admins).
3. If you are signed out, `/admin` shows **Sign in to the admin panel** with a Google button. After signing in with the admin account, the panel opens on the dashboard.

Signed-in accounts without the admin role are sent back to the home page with an "Admins only" message.

### 3. Add more admins

1. The new admin signs in to the app once.
2. An existing admin opens **Admin → Users**, finds them, and changes their role to **Admin**.
3. The new admin reloads the app and the **Admin** link appears.

Admins cannot remove their own role; another admin has to do it. The `Role` field on `Users/{email}` mirrors the claim for display only and cannot be edited from the browser.

## What the admin panel does

From 1024px wide the sections are in a sidebar; on phones and tablets they are a row of buttons at the top of the panel (swipe sideways for more). Every change is validated (Zod + React Hook Form), written to Firestore and recorded in the activity log; deletes ask for confirmation first.

| Section | What you can do |
| --- | --- |
| **Dashboard** | Animated charts of players, games played, coins earned and redeemed, and activity over time |
| **Activity log** | Recent player actions and every change made by an admin |
| **Users** | Search players, view their details, change role, ban or unban, adjust coins |
| **Rewards** | Set coin values and the redeem threshold; approve or reject redemption requests |
| **Scores** | Review and remove finished games behind the leaderboard |
| **Feedback** | Read and triage bug reports and ideas sent from the Feedback page |
| **Questions** | List, add, edit and delete questions; import a list (JSON or CSV); filter by category, mode and difficulty; bulk delete |
| **Modes & unlocks** | Create and edit ways to play, their levels and unlock rules |
| **Categories** | Choose which categories players can pick, and their order |
| **Quizzes** | Themed quizzes featured on the home page |
| **Notifications** | Send push messages to players who turned notifications on |
| **Content** | Edit the Privacy Policy and Terms shown in the app |
| **Settings** | The home page announcement and the daily challenge |

### Adding questions in bulk

Players get their questions straight from Firestore: the mixed bank is the `KBC` collection, and each category has its own `KBC-Category-…` collection. A full game uses 16 questions.

1. Open **Admin → Questions** and pick the **Category** to fill.
2. Click **Import**.
3. Either click **Load 16 starter questions** (ready-made questions for the seven built-in categories; the mixed bank gets all 112), choose a `.json` or `.csv` file, or paste the list.
4. Check the preview: it shows how many questions are ready and which rows will be skipped, and why.
5. To swap an old question bank for the new one, tick **Delete the N questions already in …**. You'll be asked to confirm before anything is deleted.
6. Click **Add N questions** (or **Replace with N questions**).

CSV format (header row required, `difficulty` and `mode` optional):

```csv
question,option1,option2,option3,option4,answer,difficulty,mode
Which planet is known as the Red Planet?,Venus,Mars,Jupiter,Mercury,Mars,Easy,
"Who wrote ""Wings of Fire""?",Jawaharlal Nehru,A.P.J. Abdul Kalam,Sarojini Naidu,C.V. Raman,B,Easy,Classic
```

JSON format:

```json
[
  {
    "question": "What is the currency of Japan?",
    "options": ["Yuan", "Yen", "Won", "Ringgit"],
    "answer": "Yen",
    "difficulty": "Easy",
    "mode": "Quick Fire"
  }
]
```

- `answer` can be the option text, a letter (`A`–`D`) or a number (`1`–`4`).
- `difficulty` is `Easy`, `Medium` or `Hard`. `mode` is the name of a mode from **Modes & unlocks**.
- The 50:50 lifeline and the audience poll are filled in automatically; edit a question afterwards to change them.
- To delete old questions without importing, tick the box in the table header to select every question shown, then click **Delete N selected**.

### Coins and payouts

Players earn coins for every finished game (set the values in **Admin → Rewards**). On their **Account** page they see their balance and how close they are to the redeem threshold. Once they reach it, they can click **Request payout**. The request then shows up in **Admin → Rewards → Redemption requests**, where an admin approves it (the coins leave the player's balance) or rejects it.

## Scripts

Run from the project root:

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server on http://127.0.0.1:3000 |
| `npm run build` | Builds the production app into `dist/` |
| `npm run preview` | Serves the built app locally |
| `npm test` | Runs the Vitest + Testing Library tests in `src/tests/` |
| `npx tsc --noEmit` | Type-checks the project |

Run from `functions/`:

| Command | What it does |
| --- | --- |
| `npm run deploy` | Deploys Cloud Functions and Firestore rules |
| `npm run grant-admin -- <email>` | Gives an account the admin role |
| `npm run generate-keys` | Creates the key pair for encrypting push tokens |

## Project structure

```
src/
  components/      Shared UI: app shell (layout/), buttons, cards, fields, skeletons, dialogs, admin tables
  features/admin/  Admin panel: pages, components, hooks, stores and the section list (sections.ts)
  hooks/           Shared hooks (Google sign-in, game engine, async loading)
  lib/             Data access (api.ts, admin-api.ts), Firebase setup, routes and navigation, types
  services/        Auth and database controllers (Zustand stores)
  stores/          Theme, toasts and dialogs
  styles/          design.css: design tokens and shared classes (light and dark)
  ui/              Player-facing pages (home, play, results, settings, sign in…)
  tests/           Vitest tests
functions/         Cloud Functions and the admin/key scripts
firestore.rules    Firestore security rules (admin writes need the admin claim)
firebase.json      Hosting, rules and functions config
```

## Deploying

```bash
npm run deploy   # builds, then deploys Hosting and Firestore rules (works on the free Spark plan)
```

Full steps, including one-time setup and what needs the Blaze plan: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

Hosting serves `dist/` and sends every path to `index.html`, so links such as `/admin/users` work when opened directly. Deploy the rules and functions as described in [Firebase setup](#firebase-setup) whenever they change.

## Troubleshooting

- **"Admins only" after you were granted the role:** your sign-in still carries the old token. Reload the page, or sign out and in again.
- **`grant-admin` says there is no user record:** sign in to the app once with that e-mail first, and check `GOOGLE_CLOUD_PROJECT` points to the right project.
- **Sign up says "Code not sent":** check the values in `functions/.env` and the `SMTP_PASSWORD` secret. Gmail needs an App password. Then look at the `sendOtp` logs in the Firebase console (Functions → Logs).
- **Sign up says "Email sign up is not available right now":** `sendOtp` / `verifyOtp` have not been deployed yet. Deploy them as shown in [Email sign up (OTP)](#email-sign-up-otp).
- **"Sign-in window blocked":** allow pop-ups for the site, then try again.
- **`auth/unauthorized-domain`:** add the domain you are using to Authentication → Settings → Authorized domains.
- **Admin saves fail with "permission denied":** deploy the latest `firestore.rules`, and make sure the account has the admin claim.
- **The app shows a "Firebase config missing" screen:** `.env.local` is missing values, or it is not in the project root. Restart `npm run dev` after editing it.

## Contact

Questions about the app, the Privacy Policy or the Terms: [singhteekam.in@gmail.com](mailto:singhteekam.in@gmail.com).
