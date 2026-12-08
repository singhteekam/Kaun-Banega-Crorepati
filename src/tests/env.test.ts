import { expect, it } from 'vitest';
import { parseFirebaseConfig } from '@/lib/env';

const validEnv = {
  VITE_FIREBASE_API_KEY: 'AIzaSyD-brainquiz-demo-key',
  VITE_FIREBASE_AUTH_DOMAIN: 'brain-quiz-1234.firebaseapp.com',
  VITE_FIREBASE_PROJECT_ID: 'brain-quiz-1234',
  VITE_FIREBASE_APP_ID: '1:204518839201:web:8a1f2c3d4e5f6a7b',
};

it('accepts a complete config and leaves optional values out', () => {
  const result = parseFirebaseConfig({ ...validEnv, VITE_FIREBASE_STORAGE_BUCKET: '' });
  expect(result).toEqual({
    success: true,
    config: {
      apiKey: 'AIzaSyD-brainquiz-demo-key',
      authDomain: 'brain-quiz-1234.firebaseapp.com',
      projectId: 'brain-quiz-1234',
      appId: '1:204518839201:web:8a1f2c3d4e5f6a7b',
    },
  });
});

it('lists every missing or empty variable by name', () => {
  const result = parseFirebaseConfig({ VITE_FIREBASE_API_KEY: 'AIzaSyD-brainquiz-demo-key', VITE_FIREBASE_APP_ID: '  ' });
  expect(result).toEqual({
    success: false,
    missing: ['VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'],
  });
});

it('strips stray quotes and spaces around values', () => {
  const result = parseFirebaseConfig({ ...validEnv, VITE_FIREBASE_PROJECT_ID: ' "brain-quiz-1234" ' });
  expect(result.success && result.config.projectId).toBe('brain-quiz-1234');
});
