import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const srcDir = fileURLToPath(new URL('./src', import.meta.url));

// Vite reads .env files only from the project root. A .env/.env.local saved inside src/ is otherwise ignored,
// which leaves every VITE_FIREBASE_* value empty. Fill in any value the root files don't set from src/ as a fallback
// (Vite gives VITE_* variables already in process.env priority when it loads the env).
function applySrcEnvFallback(mode: string) {
  const rootEnv = loadEnv(mode, rootDir, 'VITE_');
  const srcEnv = loadEnv(mode, srcDir, 'VITE_');
  const filled = Object.keys(srcEnv).filter((key) => !(key in rootEnv) && !(key in process.env));
  for (const key of filled) process.env[key] = srcEnv[key];
  if (filled.length > 0) {
    console.warn(`[env] Read ${filled.join(', ')} from src/. Move your .env files to the project root, next to vite.config.ts.`);
  }
}

export default defineConfig(({ mode }) => {
  applySrcEnvFallback(mode);
  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: {
      port: 3000,
      host: '127.0.0.1',
    },
    test: { environment: 'jsdom', include: ['src/tests/**/*.test.{ts,tsx,js}'] },
  };
});
