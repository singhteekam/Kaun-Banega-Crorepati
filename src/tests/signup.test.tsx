import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { describeSignUpError, otpSchema, signUpDetailsSchema } from '@/lib/signup';
import { routes } from '../router';
import { useSnackbar } from '@/stores/snackbar';

vi.mock('@/lib/firebase', () => ({ db: {}, auth: { currentUser: null }, functions: {} }));
vi.mock('firebase/auth', () => ({ GoogleAuthProvider: class {}, onAuthStateChanged: () => () => {} }));

const sendSignUpOtp = vi.fn();
vi.mock('@/lib/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/api')>()),
  sendSignUpOtp: (email: string) => sendSignUpOtp(email),
}));

afterEach(() => {
  cleanup();
  sendSignUpOtp.mockReset();
  useSnackbar.setState({ toasts: [] });
});

describe('sign up rules', () => {
  const valid = { email: 'Riya.Sharma@Example.com ', password: 'quizmaster', confirmPassword: 'quizmaster' };

  it('accepts a valid email and lowercases it', () => {
    expect(signUpDetailsSchema.parse(valid).email).toBe('riya.sharma@example.com');
  });

  it('rejects a bad email, a short password and a mismatch', () => {
    const messages = (input: typeof valid) => signUpDetailsSchema.safeParse(input).error?.issues.map((i) => i.message);
    expect(messages({ ...valid, email: 'riya@' })).toContain('Invalid email address');
    expect(messages({ ...valid, password: 'short', confirmPassword: 'short' })).toContain('Password must be at least 8 characters');
    expect(messages({ ...valid, confirmPassword: 'quizmastr' })).toContain('Passwords do not match');
  });

  it('only accepts a 6-digit code', () => {
    expect(otpSchema.safeParse({ otp: '042917' }).success).toBe(true);
    expect(otpSchema.safeParse({ otp: '4291' }).success).toBe(false);
  });

  it('maps server reasons to toast titles', () => {
    const error = Object.assign(new Error('This code has expired. Tap Resend OTP to get a new one.'), {
      code: 'functions/deadline-exceeded',
      details: { reason: 'expired' },
    });
    expect(describeSignUpError(error, 'Account not created').title).toBe('Code expired');
    const inUse = Object.assign(new Error('in use'), { details: { reason: 'email-in-use' } });
    expect(describeSignUpError(inUse, 'Code not sent').title).toBe('Email already in use');
    const cooldown = Object.assign(new Error('wait'), { details: { reason: 'cooldown', retryAfter: 41 } });
    expect(describeSignUpError(cooldown, 'Code not sent').retryAfter).toBe(41);
  });
});

describe('Sign Up page', () => {
  const open = () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/sign-up'] });
    render(<RouterProvider router={router} />);
  };
  const fill = (email: string) => {
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'quizmaster' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'quizmaster' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send OTP' }));
  };

  it('is linked from the sign-in page', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/sign-in'] });
    render(<RouterProvider router={router} />);
    expect(screen.getByRole('link', { name: 'Sign up with email' }).getAttribute('href')).toBe('/sign-up');
  });

  it('shows the "Invalid email address" toast and does not send a code', async () => {
    open();
    fill('riya@example');
    await waitFor(() => expect(useSnackbar.getState().toasts.map((t) => t.title)).toContain('Invalid email address'));
    expect(sendSignUpOtp).not.toHaveBeenCalled();
  });

  it('moves to the code step after the OTP is sent', async () => {
    sendSignUpOtp.mockResolvedValue({ ok: true, expiresInSeconds: 600, resendInSeconds: 60 });
    open();
    fill('riya@example.com');
    expect(await screen.findByRole('button', { name: 'Verify & Create Account' })).toBeTruthy();
    expect(sendSignUpOtp).toHaveBeenCalledWith('riya@example.com');
    expect(screen.getByLabelText('6-digit code')).toBeTruthy();
    expect((screen.getByRole('button', { name: /Resend OTP/ }) as HTMLButtonElement).disabled).toBe(true);
  });
});
