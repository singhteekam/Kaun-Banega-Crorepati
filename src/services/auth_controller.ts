import { FirebaseError } from 'firebase/app';
import { GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, type User } from 'firebase/auth';
import { create } from 'zustand';
import { auth } from '@/lib/firebase';
import { showSnackbar } from '@/stores/snackbar';

// Sound preferences live in localStorage (same keys as the original app).
const getBool = (key: string): boolean | null => {
  const value = localStorage.getItem(key);
  return value === null ? null : value === 'true';
};
const setBool = (key: string, value: boolean) => localStorage.setItem(key, String(value));

const googleProvider = new GoogleAuthProvider();

// Popup errors that mean "the user closed / cancelled the account picker".
const CANCELLED = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled']);
const PICKER_FAILED = new Set(['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment']);

interface AuthControllerState {
  user: User | null;
  /** True once Firebase has restored (or ruled out) a saved session. */
  authReady: boolean;
  /** The "admin" custom claim of the signed-in user. Firestore rules check the same claim. */
  isAdmin: boolean;
  isStartupSound: boolean;
  isTimerSound: boolean;
  isNewQuesSound: boolean;

  onInit: () => void;
  refreshClaims: () => Promise<void>;
  setStartupSoundValue: (value: boolean) => void;
  setTimerSoundValue: (value: boolean) => void;
  setNewQuesSoundValue: (value: boolean) => void;
  signInWithGoogle: () => Promise<User | null | undefined>;
  /** Signs in an account made with email sign up. Errors are left to the caller. */
  signInWithPassword: (email: string, password: string) => Promise<User>;
  signOutGoogle: () => Promise<void>;
}

export const useAuthController = create<AuthControllerState>((set, get) => ({
  user: auth.currentUser,
  authReady: false,
  isAdmin: false,
  isStartupSound: getBool('isStartupSound') ?? true,
  isTimerSound: getBool('isTimerSound') ?? true,
  isNewQuesSound: getBool('isNewQuesSound') ?? true,

  onInit: () => {
    set({
      isStartupSound: getBool('isStartupSound') ?? true,
      isTimerSound: getBool('isTimerSound') ?? true,
      isNewQuesSound: getBool('isNewQuesSound') ?? true,
    });
  },

  refreshClaims: async () => {
    const user = auth.currentUser;
    if (!user) {
      set({ isAdmin: false });
      return;
    }
    try {
      const token = await user.getIdTokenResult(true);
      set({ isAdmin: token.claims.admin === true });
    } catch {
      set({ isAdmin: false });
    }
  },

  setStartupSoundValue: (value) => {
    setBool('isStartupSound', value);
    set({ isStartupSound: value });
  },
  setTimerSoundValue: (value) => {
    setBool('isTimerSound', value);
    set({ isTimerSound: value });
  },
  setNewQuesSoundValue: (value) => {
    setBool('isNewQuesSound', value);
    set({ isNewQuesSound: value });
  },

  signInWithGoogle: async () => {
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      set({ user: userCredential.user });
      await get().refreshClaims();
    } catch (e) {
      if (e instanceof FirebaseError) {
        if (CANCELLED.has(e.code)) return get().user;
        if (PICKER_FAILED.has(e.code)) {
          showSnackbar('Sign-in window blocked', 'Allow pop-ups for this site, then try again.', { variant: 'error' });
          return undefined;
        }
        if (e.code === 'auth/account-exists-with-different-credential') {
          showSnackbar('Sign-in failed', 'Account already exists with different credentials.', { variant: 'error' });
        } else if (e.code === 'auth/invalid-credential') {
          showSnackbar('Sign-in failed', 'Error occurred while accessing credentials.', { variant: 'error' });
        }
      } else {
        showSnackbar('Sign-in failed', 'Error occurred using Google sign in.', { variant: 'error' });
      }
    }
    return get().user;
  },

  signInWithPassword: async (email, password) => {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    set({ user });
    await get().refreshClaims();
    return user;
  },

  signOutGoogle: async () => {
    await signOut(auth);
    set({ user: auth.currentUser, isAdmin: false });
  },
}));

// Keep `user` and the admin claim in sync with Firebase Auth (the web restores the session asynchronously).
// authReady turns true only once the claim is known, so the admin panel never flashes "admins only" to an admin.
onAuthStateChanged(auth, (user) => {
  useAuthController.setState({ user });
  void useAuthController
    .getState()
    .refreshClaims()
    .finally(() => useAuthController.setState({ authReady: true }));
});

/** Equivalent of `AuthController.to`. */
export const AuthController = { get to() { return useAuthController.getState(); } };
