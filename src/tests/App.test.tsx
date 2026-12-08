import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { expect, it, vi } from 'vitest';
import { routes } from '../router';

// No Firebase web config in tests.
vi.mock('@/lib/firebase', () => ({ db: {}, auth: { currentUser: null } }));
vi.mock('firebase/auth', () => ({ GoogleAuthProvider: class {}, onAuthStateChanged: () => () => {} }));

it('renders the splash screen', () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] });
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('img', { name: 'Brain Quiz' })).toBeTruthy();
});

it('renders the About page', () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/About'] });
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('heading', { name: 'About' })).toBeTruthy();
  expect(screen.getByText('imteekam@gmail.com')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Privacy Policy' }).getAttribute('href')).toBe(
    'http://brainquiz.singhteekam.in/privacypolicy'
  );
});
