# Migration

Migrated from **BrainQuiz-web** (flutter) to **react-vite**.

The old app was not changed.

## What the old app contained

- 1 pages / routes
- 0 API endpoints
- 0 data models
- 0 environment variables
- 16 assets
- 1 test cases

The full inventory and the step-by-step plan are in .toolsmith/migration/.

## Libraries

- audioplayers: replace. The browser's <video> and <audio> elements.
- cloud_firestore: replace -> firebase. Firebase has a JavaScript SDK with the same services.
- cupertino_icons: drop. Only exists to build or lint Flutter apps. The new stack has its own tooling.
- firebase_auth: replace -> firebase. Firebase has a JavaScript SDK with the same services.
- firebase_core: replace -> firebase. Firebase has a JavaScript SDK with the same services.
- fl_chart: replace -> recharts. Charts: Charts for React.
- flutter: drop. Only exists to build or lint Flutter apps. The new stack has its own tooling.
- flutter_signin_button: decide. A Dart / Flutter package with no known web equivalent. Decide what replaces it (or whether it is still needed).
- flutter_test: replace -> vitest, @testing-library/react. Dart tests are rewritten as Vitest tests (Testing Library for React.).
- get: replace -> zustand. State management: Small store for React.
- google_sign_in: decide. A Dart / Flutter package with no known web equivalent. Decide what replaces it (or whether it is still needed).
- percent_indicator: decide. A Dart / Flutter package with no known web equivalent. Decide what replaces it (or whether it is still needed).
- shared_preferences: replace. Settings go to localStorage. Secrets must not live in the browser: keep tokens in HttpOnly cookies set by the server.
- simple_animations: replace -> motion. Animations: Motion for React.
- url_launcher: replace. A normal link (<a href>) or window.open.
