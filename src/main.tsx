import './style.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import FirebaseConfigMissing from '@/components/FirebaseConfigMissing';

const root = createRoot(document.getElementById('root')!);

// getAuth() in src/lib/firebase.ts throws auth/invalid-api-key at import time when the web config is missing,
// which used to leave a blank page. Check first, then load Firebase-dependent modules dynamically.
const REQUIRED_ENV = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'];
const missing = REQUIRED_ENV.filter((key) => !import.meta.env[key]);

async function start() {
  if (missing.length) {
    root.render(<FirebaseConfigMissing missing={missing} />);
    return;
  }
  try {
    const [{ routes }, { useAuthController }, { useDBController }] = await Promise.all([
      import('./router'),
      import('@/services/auth_controller'),
      import('@/services/db_controller'),
    ]);

    // Firebase.initializeApp() happens in src/lib/firebase.ts; Get.put(...) runs each controller's onInit.
    useAuthController.getState().onInit();
    useDBController.getState().onInit();

    const router = createBrowserRouter(routes);

    root.render(
      <StrictMode>
        <RouterProvider router={router} />
      </StrictMode>
    );
  } catch (e) {
    console.error(e);
    root.render(<FirebaseConfigMissing missing={[]} error={e instanceof Error ? e.message : String(e)} />);
  }
}

void start();
