## Product Vision

BrainQuiz is a quiz application being migrated from a Flutter codebase to a React web app. The package name is 'brainquiz-react' (package.json:2), and the placeholder UI says 'BrainQuiz-web is being migrated here. The pages arrive one step at a time from the Migrate page.' (src/App.tsx:4-5). Both README.md:1-3 and readme.md:1-3 still contain the default Flutter boilerplate ('A new Flutter project.'), so no product goals are written down anywhere. The quiz focus is inferred only from the name, and the source Flutter app is not among the analyzed files. The near-term goal is a page-by-page migration to a React web app with the same features as the original.

## Target Users

No file in the analyzed set describes the target users. README.md:1-17 is unmodified Flutter boilerplate, and src/App.tsx:3-6 shows only a migration placeholder. Based on the 'brainquiz' name (package.json:2, README.md:1), the likely end users are quiz takers. The recharts dependency (package.json:23) hints that users may see score or progress charts. Personas should be confirmed against the original Flutter app before migration continues.

## Core Features

No features are implemented yet. src/App.tsx:1-8 renders only a static heading and a migration notice, and no routes or models were detected. The installed dependencies suggest what is planned: forms with validation via react-hook-form, @hookform/resolvers and zod (package.json:13,21,27); client-side routing via react-router (package.json:22); charts via recharts (package.json:23); animations via motion (package.json:18); global state via zustand (package.json:28); and a Firebase-backed data or auth layer (package.json:16). The likely feature set (quiz play, scoring, results history) is inferred, not observed, and should be checked against the Flutter source.

## Tech Stack

Frontend: React 19 with react-dom (package.json:19-20), built with Vite 8 (package.json:41) using @vitejs/plugin-react (package.json:36, vite.config.ts:2,7), and written in TypeScript (package.json:40, src/main.tsx, vite.config.ts). Styling uses Tailwind CSS v4 through the @tailwindcss/vite plugin (package.json:25,32; vite.config.ts:3,7). shadcn-style UI is inferred from class-variance-authority, clsx, tailwind-merge, tw-animate-css and lucide-react (package.json:14,15,24,26,17), but no components.json or src/components/ui was among the analyzed files. State management is zustand (package.json:28), forms and validation are react-hook-form with zod (package.json:21,27), and Firebase is the probable backend-as-a-service (package.json:16). The project is an ES module package (package.json:5). The package manager is undetermined because no lockfile was found.

## Project Structure

This is a single-package Vite SPA with source under src/, and the '@' alias maps to ./src (vite.config.ts:8). The entry point src/main.tsx:1-10 imports a global stylesheet (src/main.tsx:1) and mounts <App/> inside StrictMode on #root (src/main.tsx:6-9), which implies an index.html at the project root (not shown). src/App.tsx:1-8 is the only component. Tests are expected under src/tests/**/*.test.{ts,tsx,js} (vite.config.ts:13). There are two README files, README.md and readme.md, with identical Flutter content. These collide on case-insensitive filesystems such as Windows and macOS defaults, so one should be removed. No pages/, components/, stores/ or lib/ folders exist yet.

## Data Models

No data models were detected, and none are defined in the analyzed files. The detected database is 'none', but the firebase dependency (package.json:16) suggests that Firestore or Realtime Database will hold the data after migration. Zod (package.json:27) will likely be used to define runtime schemas for entities such as quizzes, questions, answers and user scores. These entity names are inferred from the domain and are unverified. Models should be ported from the original Flutter app's Dart classes and Firebase collections.

## API Routes

No API routes or client-side routes were detected, and the backend is listed as 'unknown'. react-router is installed (package.json:22), but src/App.tsx:1-8 and src/main.tsx:6-10 set up no router. There is no server code in the repository, so the app presumably talks directly to Firebase from the client (package.json:16) rather than to a custom REST API. Page routes (for example home, quiz, results, login) will need to be defined during migration. Those examples are inferred.

## Auth & Security

No authentication or security code exists yet. src/App.tsx:1-8 is a public placeholder with no guards. Firebase is a dependency (package.json:16), so Firebase Authentication is the likely auth provider, but nothing initializes it. .env.example:1 says 'no environment variables were found in the old app'. Firebase web config (apiKey, projectId and similar) will still be needed, and it should go in VITE_-prefixed env variables rather than being hardcoded. Real access control must be enforced through Firestore/Storage security rules, because the client config is public by design. The dev server binds only to 127.0.0.1 (vite.config.ts:11), which limits local exposure.

## External Services

Firebase (package.json:16, ^13.4.0) is the only external service dependency. It is probably used for auth, database and possibly hosting, but no initialization code or config files (firebase.json, .firebaserc) were among the analyzed files. lucide-react (package.json:17) is a bundled icon library, not a remote service. No analytics, payment or third-party API clients are present. .env.example:1 confirms that no service credentials have been carried over yet.

## Dev Workflow

The scripts are: 'dev' runs the Vite dev server on 127.0.0.1:3000 (package.json:7; vite.config.ts:9-12), 'build' runs vite build (package.json:8), 'preview' serves the build (package.json:10), and 'test' runs vitest once (package.json:9). Vitest uses the jsdom environment and only collects src/tests/**/*.test.{ts,tsx,js} (vite.config.ts:13), with @testing-library/react available (package.json:33). @playwright/test is installed (package.json:31) but has no script or config, so E2E testing is not wired up. ESLint and Prettier are installed (package.json:37,39) without lint or format scripts, and there is no typecheck script (for example 'tsc --noEmit'). The package manager is unknown because no lockfile was detected, so one should be chosen and committed.

## Deployment Strategy

No deployment configuration is present. 'vite build' (package.json:8) produces a static SPA bundle (dist/ by default), which can be hosted on any static host. Because Firebase is a dependency (package.json:16), Firebase Hosting is a natural target, but no firebase.json or CI pipeline exists. Once react-router is adopted (package.json:22), SPA fallback rewrites to index.html will be required. No env-specific build modes are configured (.env.example:1).

## Known Constraints

1) The migration is in progress: src/App.tsx:4-5 is a placeholder, and features are to be ported 'one step at a time from the Migrate page', which is not part of this repo. 2) The documentation is stale. README.md and readme.md (lines 1-17) describe a Flutter project, and the duplicate filenames clash on case-insensitive filesystems. 3) Dependency versions are unusually new major releases (for example typescript ^7.0.2, vite ^8.4.1, vitest ^5.1.2, react-router ^8.5.3, firebase ^13.4.0; package.json:22,40-42,16), so breaking API changes against existing docs and examples are possible. 4) The 'test' key in vite.config.ts:13 may need to move to vitest.config or use a reference to vitest/config for type-checking. 5) Firebase config and env variables are absent (.env.example:1), and several installed tools (Playwright, ESLint, Prettier) are not wired into scripts (package.json:6-11).
