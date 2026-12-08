import {
  collection,
  doc,
  getDocs,
  setDoc,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { z } from 'zod';
import { create } from 'zustand';
import { auth, db } from '@/lib/firebase';

// One question document of a category collection ("KBC", "KBC<category>").
export const questionDocSchema = z.object({
  question: z.string(),
  option1: z.string(),
  option2: z.string(),
  option3: z.string(),
  option4: z.string(),
  answer: z.string(),
  ff1: z.string(),
  ff2: z.string(),
  ff3: z.string(),
  ff4: z.string(),
  ap1: z.number().int(),
  ap2: z.number().int(),
  ap3: z.number().int(),
  ap4: z.number().int(),
});
export type QuestionDoc = z.infer<typeof questionDocSchema>;

const questionConverter: FirestoreDataConverter<QuestionDoc | null> = {
  toFirestore: (data) => data ?? {},
  fromFirestore: (snapshot: QueryDocumentSnapshot) => {
    const parsed = questionDocSchema.safeParse(snapshot.data());
    if (!parsed.success) {
      console.warn(`Skipping invalid question document ${snapshot.ref.path}`, parsed.error);
      return null;
    }
    return parsed.data;
  },
};

// Dart's List.shuffle (Fisher–Yates).
function shuffleInPlace<T>(list: T[]): T[] {
  for (let i = list.length - 1; i > 0; i--) {
    const n = Math.floor(Math.random() * (i + 1));
    [list[i], list[n]] = [list[n], list[i]];
  }
  return list;
}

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

const LIST_KEYS = [
  'questions',
  'option1',
  'option2',
  'option3',
  'option4',
  'answers',
  'fOp1',
  'fOp2',
  'fOp3',
  'fOp4',
  'aOp1',
  'aOp2',
  'aOp3',
  'aOp4',
] as const satisfies readonly (keyof QuestionLists)[];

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

/** Copies every list so subscribers see new references after an in-place change. */
const snapshotLists = (s: QuestionLists): QuestionLists =>
  Object.fromEntries(LIST_KEYS.map((k) => [k, [...s[k]]])) as unknown as QuestionLists;

interface DBControllerState extends QuestionLists {
  category: string;
  setCategory: (category: string) => void;
  onInit: () => void;
  initializeList: () => void;
  fetchAllQuestions: () => Promise<void>;
  shuffle: (questions?: string[]) => string[];
  saveNewUserToDB: () => Promise<void>;
}

export const useDBController = create<DBControllerState>((set, get) => ({
  ...emptyLists(),
  category: 'KBC',

  setCategory: (category) => set({ category }),

  onInit: () => {
    get().initializeList();
    void get().fetchAllQuestions();
    console.log('the categogy is:    ' + get().category);
  },

  initializeList: () => set(emptyLists()),

  fetchAllQuestions: async () => {
    const value = await getDocs(collection(db, `${get().category}`).withConverter(questionConverter));
    const queryData = shuffleInPlace([...value.docs]);
    const lists = snapshotLists(get());
    queryData.forEach((snap) => {
      const result = snap.data();
      if (!result) return;
      lists.questions.push(result.question);
      lists.option1.push(result.option1);
      lists.option2.push(result.option2);
      lists.option3.push(result.option3);
      lists.option4.push(result.option4);
      lists.answers.push(result.answer);
      lists.fOp1.push(result.ff1);
      lists.fOp2.push(result.ff2);
      lists.fOp3.push(result.ff3);
      lists.fOp4.push(result.ff4);
      lists.aOp1.push(result.ap1);
      lists.aOp2.push(result.ap2);
      lists.aOp3.push(result.ap3);
      lists.aOp4.push(result.ap4);
    });
    set(lists);
  },

  // Shuffles all parallel lists together. Same loop as the original (starts at length - 2, stops at 1).
  shuffle: (questions) => {
    const lists = snapshotLists(get());
    const q = questions ? [...questions] : lists.questions;
    lists.questions = q;
    for (let i = q.length - 2; i > 0; i--) {
      const n = Math.floor(Math.random() * (i + 1));
      for (const key of LIST_KEYS) {
        const list = lists[key] as unknown[];
        const temp = list[i];
        list[i] = list[n];
        list[n] = temp;
      }
    }
    set(lists);
    return q;
  },

  saveNewUserToDB: async () => {
    const user = auth.currentUser!;
    const users = collection(db, 'Users');
    await setDoc(doc(users, user.email!), {
      Name: user.displayName,
      Email: user.email,
      PhotoURL: user.photoURL,
      'SignIn time': new Date(),
    });
  },
}));

/** Equivalent of `DBController.to`. */
export const DBController = { get to() { return useDBController.getState(); } };
