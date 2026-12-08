import './style.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import FirebaseConfigMissing from '@/components/FirebaseConfigMissing';
import { firebaseConfigResult } from '@/lib/env';

const root = createRoot(document.getElementById('root')!);

// getAuth() in src/lib/firebase.ts throws auth/invalid-api-key at import time when the web config is missing,
// which used to leave a blank page. Validate first (src/lib/env.ts), then load Firebase-dependent modules dynamically.
async function start() {
  if (!firebaseConfigResult.success) {
    root.render(<FirebaseConfigMissing missing={firebaseConfigResult.missing} />);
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
