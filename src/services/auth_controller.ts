import { FirebaseError } from 'firebase/app';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { create } from 'zustand';
import { auth } from '@/lib/firebase';
import { showSnackbar } from '@/stores/snackbar';

// shared_preferences -> localStorage (same keys).
const getBool = (key: string): boolean | null => {
  const value = localStorage.getItem(key);
  return value === null ? null : value === 'true';
};
const setBool = (key: string, value: boolean) => localStorage.setItem(key, String(value));

// google_sign_in -> Firebase Auth popup with the Google provider.
const googleProvider = new GoogleAuthProvider();

// Popup errors that mean "the user closed / cancelled the account picker" (googleSignIn.signIn() returned null).
const CANCELLED = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled']);
// Errors thrown before a Google account was picked (the outer try in Dart: silently returns null).
const PICKER_FAILED = new Set(['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment']);

interface AuthControllerState {
  user: User | null;
  isStartupSound: boolean;
  isTimerSound: boolean;
  isNewQuesSound: boolean;

  onInit: () => void;
  checkValues: () => void;
  getStartupSoundValue: () => boolean | null;
  getTimerSoundValue: () => boolean | null;
  getNewQuesSoundValue: () => boolean | null;
  setStartupSoundValue: (value: boolean) => void;
  setTimerSoundValue: (value: boolean) => void;
  setNewQuesSoundValue: (value: boolean) => void;
  signInWithGoogle: () => Promise<User | null | undefined>;
  signOutGoogle: () => Promise<void>;
}

export const useAuthController = create<AuthControllerState>((set, get) => ({
  user: auth.currentUser,
  isStartupSound: getBool('isStartupSound') ?? true,
  isTimerSound: getBool('isTimerSound') ?? true,
  isNewQuesSound: getBool('isNewQuesSound') ?? true,

  onInit: () => {
    get().checkValues();
  },

  checkValues: () => {
    set({
      isStartupSound: get().getStartupSoundValue() ?? true,
      isTimerSound: get().getTimerSoundValue() ?? true,
      isNewQuesSound: get().getNewQuesSoundValue() ?? true,
    });
  },

  getStartupSoundValue: () => getBool('isStartupSound'),
  getTimerSoundValue: () => getBool('isTimerSound'),
  getNewQuesSoundValue: () => getBool('isNewQuesSound'),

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
    } catch (e) {
      if (e instanceof FirebaseError) {
        if (CANCELLED.has(e.code)) return get().user;
        if (PICKER_FAILED.has(e.code)) return undefined;
        if (e.code === 'auth/account-exists-with-different-credential') {
          showSnackbar('An error occured', 'Account already exists with different credentials.', {
            snackPosition: 'BOTTOM',
          });
        } else if (e.code === 'auth/invalid-credential') {
          showSnackbar('An error occured', 'Error occurred while accessing credentials.', {
            snackPosition: 'BOTTOM',
          });
        }
      } else {
        showSnackbar('An error occured', 'Error occurred using Google sign in.', { snackPosition: 'BOTTOM' });
      }
    }
    return get().user;
  },

  signOutGoogle: async () => {
    await signOut(auth);
    console.log('User signed out');
    set({ user: auth.currentUser });
  },
}));

// Keep `user` in sync with Firebase Auth (FirebaseAuth.instance.currentUser is restored asynchronously on the web).
onAuthStateChanged(auth, (user) => useAuthController.setState({ user }));

/** Equivalent of `AuthController.to`. */
export const AuthController = { get to() { return useAuthController.getState(); } };
