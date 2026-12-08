import { create } from 'zustand';
import { fetchQuestions, saveUserProfile } from '@/lib/api';
import { ALL_CATEGORIES_ID } from '@/lib/categories';
import { auth } from '@/lib/firebase';
import { describeError } from '@/stores/snackbar';

export { questionDocSchema, type QuestionDoc } from '@/lib/types';

// Fisher–Yates.
function shuffleInPlace<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const n = Math.floor(Math.random() * (i + 1));
    [list[i], list[n]] = [list[n], list[i]];
  }
  return list;
}

/** The questions of the current game as parallel lists (index i of every list belongs to question i). */
export interface QuestionLists {
  questions: string[];
  option1: string[];
  option2: string[];
  option3: string[];
  option4: string[];
  answers: string[];
  fOp1: string[];
  fOp2: string[];
  fOp3: string[];
  fOp4: string[];
  aOp1: number[];
  aOp2: number[];
  aOp3: number[];
  aOp4: number[];
}

const emptyLists = (): QuestionLists => ({
  questions: [],
  option1: [],
  option2: [],
  option3: [],
  option4: [],
  answers: [],
  fOp1: [],
  fOp2: [],
  fOp3: [],
  fOp4: [],
  aOp1: [],
  aOp2: [],
  aOp3: [],
  aOp4: [],
});

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

interface DBControllerState extends QuestionLists {
  category: string;
  status: LoadStatus;
  error: string | null;
  setCategory: (category: string) => void;
  initializeList: () => void;
  /** Loads and shuffles the questions of a category. Resolves to true when at least one question is ready. */
  loadCategory: (category: string) => Promise<boolean>;
  saveNewUserToDB: () => Promise<void>;
}

export const useDBController = create<DBControllerState>((set, get) => ({
  ...emptyLists(),
  category: ALL_CATEGORIES_ID,
  status: 'idle',
  error: null,

  setCategory: (category) => set({ category }),

  initializeList: () => set({ ...emptyLists(), status: 'idle', error: null }),

  loadCategory: async (category) => {
    set({ ...emptyLists(), category, status: 'loading', error: null });
    try {
      const docs = shuffleInPlace(await fetchQuestions(category));
      if (get().category !== category) return false;
      const lists = emptyLists();
      for (const q of docs) {
        lists.questions.push(q.question);
        lists.option1.push(q.option1);
        lists.option2.push(q.option2);
        lists.option3.push(q.option3);
        lists.option4.push(q.option4);
        lists.answers.push(q.answer);
        lists.fOp1.push(q.ff1);
        lists.fOp2.push(q.ff2);
        lists.fOp3.push(q.ff3);
        lists.fOp4.push(q.ff4);
        lists.aOp1.push(q.ap1);
        lists.aOp2.push(q.ap2);
        lists.aOp3.push(q.ap3);
        lists.aOp4.push(q.ap4);
      }
      if (docs.length === 0) {
        set({ ...lists, status: 'error', error: 'This category has no questions yet. Pick another one.' });
        return false;
      }
      set({ ...lists, status: 'ready' });
      return true;
    } catch (e) {
      set({ status: 'error', error: describeError(e) });
      return false;
    }
  },

  saveNewUserToDB: async () => {
    const user = auth.currentUser;
    if (user) await saveUserProfile(user);
  },
}));

/** Equivalent of `DBController.to`. */
export const DBController = { get to() { return useDBController.getState(); } };
