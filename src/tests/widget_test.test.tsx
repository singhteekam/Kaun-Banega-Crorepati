import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, it, vi } from 'vitest';
import { routes } from '../router';

// No Firebase web config in tests.
vi.mock('@/lib/firebase', () => ({ db: {}, auth: { currentUser: null } }));
vi.mock('firebase/auth', () => ({ GoogleAuthProvider: class {}, onAuthStateChanged: () => () => {} }));

// Port of test/widget_test.dart. That file is Flutter's untouched template: it pumps MyApp and then
// expects a counter ('0' -> '1' after tapping Icons.add), which MyApp never had, so it failed in Flutter too.
// Only the part that matches the real app is kept: build the app and check that its first frame renders.
it('Counter increments smoke test', () => {
  // Build our app and trigger a frame.
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  render(<RouterProvider router={router} />);

  // home: FirstScreen()
  expect(screen.getByRole('img', { name: 'Brain Quiz' })).toBeTruthy();
});
