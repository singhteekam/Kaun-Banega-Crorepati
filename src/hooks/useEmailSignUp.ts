import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { sendSignUpOtp, verifySignUpOtp } from '@/lib/api';
import { ROUTES } from '@/lib/navigation';
import { describeSignUpError, type SignUpDetails } from '@/lib/signup';
import { useAuthController } from '@/services/auth_controller';
import { useDBController } from '@/services/db_controller';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

const showSignUpError = (error: unknown, fallbackTitle: string) => {
  const toast = describeSignUpError(error, fallbackTitle);
  showSnackbar(toast.title, toast.message, { variant: 'error' });
  return toast;
};

/**
 * Email sign up in two steps: send a code to the address, then verify it to create the account and sign in.
 * `cooldown` counts down the seconds until "Resend OTP" can be used again.
 */
export function useEmailSignUp() {
  const navigate = useNavigate();
  const [step, setStep] = useState<'details' | 'otp'>('details');
  // Kept after "Change email" so the form opens with what was typed.
  const [details, setDetails] = useState<SignUpDetails | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [resending, setResending] = useState(false);
  const resendInFlight = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const deliverCode = async (email: string, fallbackTitle: string): Promise<boolean> => {
    try {
      const result = await sendSignUpOtp(email);
      setCooldown(result.resendInSeconds);
      showSnackbar('OTP sent', `We emailed a 6-digit code to ${email}. It expires in 10 minutes.`, { variant: 'success' });
      return true;
    } catch (error) {
      const toast = showSignUpError(error, fallbackTitle);
      if (toast.retryAfter) setCooldown(toast.retryAfter);
      return false;
    }
  };

  /** Step 1: "Send OTP". Moves to the code step once the email is on its way. */
  const sendCode = async (values: SignUpDetails) => {
    setDetails(values);
    if (await deliverCode(values.email, 'Code not sent')) setStep('otp');
  };

  const resendCode = async () => {
    if (!details || cooldown > 0 || resendInFlight.current) return;
    resendInFlight.current = true;
    setResending(true);
    await deliverCode(details.email, 'Code not sent');
    resendInFlight.current = false;
    setResending(false);
  };

  const signInNewAccount = async (account: SignUpDetails) => {
    const { email, password } = account;
    try {
      await useAuthController.getState().signInWithPassword(email, password);
    } catch (error) {
      showErrorToast('Account created, sign-in failed', describeError(error), () => void signInNewAccount(account));
      return;
    }
    void navigate(ROUTES.home, { replace: true });
    showSnackbar('Account created', `Welcome to Brain Quiz! Signed in as ${email}`, { variant: 'success' });
    try {
      await useDBController.getState().saveNewUserToDB();
    } catch {
      showSnackbar('Profile not saved', 'You are signed in, but we could not save your profile. It will retry next time.', { variant: 'error' });
    }
  };

  /** Step 2: "Verify & Create Account". Resolves to false when the code was rejected. */
  const verifyCode = async (otp: string): Promise<boolean> => {
    if (!details) return false;
    try {
      await verifySignUpOtp(details.email, otp, details.password);
    } catch (error) {
      showSignUpError(error, 'Account not created');
      return false;
    }
    await signInNewAccount(details);
    return true;
  };

  const changeEmail = () => setStep('details');

  return { step, details, cooldown, resending, sendCode, resendCode, verifyCode, changeEmail };
}
