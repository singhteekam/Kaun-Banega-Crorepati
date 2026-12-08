import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { routes } from '../router';

// No Firebase web config in tests.
vi.mock('@/lib/firebase', () => ({ db: {}, auth: { currentUser: null } }));
vi.mock('firebase/auth', () => ({ GoogleAuthProvider: class {}, onAuthStateChanged: () => () => {} }));

afterEach(cleanup);

it('renders the splash screen', () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('img', { name: 'Brain Quiz' })).toBeTruthy();
});

it('renders the About page', () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/about'] });
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('heading', { name: 'About' })).toBeTruthy();
  expect(screen.getByText('imteekam@gmail.com')).toBeTruthy();
  // The Privacy Policy and Terms are shown in-app (edited in Admin → Content).
  expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe('/privacy');
  expect(screen.getByRole('link', { name: 'Terms and Conditions' }).getAttribute('href')).toBe('/terms');
});

it.each([
  ['/MyResults', '/my-results'],
  ['/About', '/about'],
  ['/SignInPage', '/sign-in'],
  ['/Results', '/leaderboard'],
])('rewrites the mixed-case URL %s to %s', async (from, to) => {
  const router = createMemoryRouter(routes, { initialEntries: [from] });
  render(<RouterProvider router={router} />);
  await waitFor(() => expect(router.state.location.pathname).toBe(to));
});
