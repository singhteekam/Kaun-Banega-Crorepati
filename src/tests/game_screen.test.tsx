import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { routes } from '../router';
import { useDBController } from '@/services/db_controller';

vi.mock('@/lib/firebase', () => ({ db: {}, auth: { currentUser: null } }));
vi.mock('firebase/auth', () => ({ GoogleAuthProvider: class {}, onAuthStateChanged: () => () => {} }));

const one = <T,>(v: T) => [v];

afterEach(() => {
  cleanup();
  useDBController.getState().initializeList();
});

it('shows a skeleton while questions load', () => {
  useDBController.setState({ status: 'loading' });
  const router = createMemoryRouter(routes, { initialEntries: ['/GameScreen'] });
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('status', { name: 'Loading questions' })).toBeTruthy();
});

it('shows an empty state with a Home button when there is no game', () => {
  const router = createMemoryRouter(routes, { initialEntries: ['/GameScreen'] });
  render(<RouterProvider router={router} />);
  expect(screen.getByRole('heading', { name: 'No game in progress' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Home' })).toBeTruthy();
});

it('shows the question, options, timer and asks before locking an option', () => {
  useDBController.setState({
    questions: one('Capital of India'),
    option1: one('Delhi'),
    option2: one('Mumbai'),
    option3: one('Pune'),
    option4: one('Agra'),
    answers: one('Delhi'),
    fOp1: one('Delhi'),
    fOp2: one(''),
    fOp3: one('Pune'),
    fOp4: one(''),
    aOp1: one(70),
    aOp2: one(10),
    aOp3: one(15),
    aOp4: one(5),
  });
  const router = createMemoryRouter(routes, { initialEntries: ['/GameScreen'] });
  render(<RouterProvider router={router} />);

  expect(screen.getByRole('heading', { name: 'Capital of India' })).toBeTruthy();
  expect(screen.getByRole('timer', { name: '45 seconds left' })).toBeTruthy();
  expect(screen.getByLabelText('Total: ₹ 0')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'B : Mumbai' }));
  expect(screen.getByRole('heading', { name: 'Lock Option B?' })).toBeTruthy();
});
