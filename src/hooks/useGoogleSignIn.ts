import { useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { useAuthController } from '@/services/auth_controller';
import { useDBController } from '@/services/db_controller';
import { showSnackbar } from '@/stores/snackbar';

/**
 * Google sign-in followed by saving the player's profile. `onSignedIn` runs as soon as the account is known;
 * a closed or blocked popup simply ends the attempt. Repeated clicks while signing in are ignored.
 */
export function useGoogleSignIn(onSignedIn?: (user: User) => void) {
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const signIn = async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      const user = await useAuthController.getState().signInWithGoogle();
      if (user == null) return;
      onSignedIn?.(user);
      await useDBController.getState().saveNewUserToDB();
    } catch {
      showSnackbar('Profile not saved', 'You are signed in, but we could not update your profile. It will retry next time.', {
        variant: 'error',
      });
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return { busy, signIn };
}
