import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import type { OptionState } from '@/components/game/OptionButton';
import { ROUTES } from '@/lib/navigation';
import { playSound, stopSound } from '@/lib/sound';
import { useAuthController } from '@/services/auth_controller';
import { useDBController, type QuestionLists } from '@/services/db_controller';
import { amount } from '@/utils/data';

const CHANNEL = 'game';
const TIMER_SECONDS = 45;
const TIMED_QUESTIONS = 4;

/** What FinalPage receives as router state. */
export interface FinalPageState {
  amount: number;
  quesAttempted: number | null;
  finalQues: string[];
  finalOpt1: string[];
  finalOpt2: string[];
  finalOpt3: string[];
  finalOpt4: string[];
  finalAns: string[];
  isQuit: number;
  category: string;
}

export type GameDialog =
  | { type: 'lock'; ans: string; val: number; optNo: number; lock: string }
  | { type: 'quit'; totalAmount: number }
  | { type: 'audiencePoll' }
  | { type: 'phoneAFriend' };

// Mutable game state: timers read and change it like the original Dart closures did; setState re-renders.
export interface GameState {
  finalQues: string[];
  finalOpt1: string[];
  finalOpt2: string[];
  finalOpt3: string[];
  finalOpt4: string[];
  finalAns: string[];
  msg: '' | 'Correct Answer' | 'Wrong Answer' | 'Time Up!!';
  wRongAns: string;
  /** Show "Correct Answer: …" (after a wrong answer or a flipped question). */
  revealAnswer: boolean;
  index: number;
  qNo: number;
  totalAmount: number;
  clock: number;
  attemptedQues: number;
  optState: OptionState[];
  aP: boolean;
  ff: boolean;
  paf: boolean;
  ftq: boolean;
  ftqUsed: boolean;
  ffUsed: boolean;
  category: string;
  isDisabled: boolean;
}

const initialState = (): GameState => ({
  finalQues: [],
  finalOpt1: [],
  finalOpt2: [],
  finalOpt3: [],
  finalOpt4: [],
  finalAns: [],
  msg: '',
  wRongAns: '',
  revealAnswer: false,
  index: 0,
  qNo: 1,
  totalAmount: 0,
  clock: TIMER_SECONDS,
  attemptedQues: 0,
  optState: ['idle', 'idle', 'idle', 'idle'],
  aP: false,
  ff: false,
  paf: false,
  ftq: false,
  ftqUsed: false,
  ffUsed: false,
  category: '',
  isDisabled: false,
});

const sounds = () => useAuthController.getState();

export function useGameEngine() {
  const navigate = useNavigate();
  const lists = useDBController(
    useShallow(
      (s): QuestionLists => ({
        questions: s.questions,
        option1: s.option1,
        option2: s.option2,
        option3: s.option3,
        option4: s.option4,
        answers: s.answers,
        fOp1: s.fOp1,
        fOp2: s.fOp2,
        fOp3: s.fOp3,
        fOp4: s.fOp4,
        aOp1: s.aOp1,
        aOp2: s.aOp2,
        aOp3: s.aOp3,
        aOp4: s.aOp4,
      })
    )
  );
  const listsRef = useRef(lists);
  listsRef.current = lists;

  const g = useRef<GameState | null>(null);
  g.current ??= initialState();
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const mounted = useRef(false);
  const timers = useRef(new Set<number>());
  const [dialog, setDialog] = useState<GameDialog | null>(null);

  const state = () => g.current as GameState;
  const setState = (fn: (s: GameState) => void) => {
    fn(state());
    rerender();
  };

  const after = (ms: number, fn: () => void) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      fn();
    }, ms);
    timers.current.add(id);
  };
  const periodic = (ms: number, fn: (cancel: () => void) => void) => {
    const id = window.setInterval(() => fn(cancel), ms);
    const cancel = () => {
      window.clearInterval(id);
      timers.current.delete(id);
    };
    timers.current.add(id);
  };

  const goToFinalPage = (isQuit: number) => {
    const s = state();
    setDialog(null);
    const finalState: FinalPageState = {
      amount: s.totalAmount,
      quesAttempted: s.qNo,
      finalQues: s.finalQues,
      finalOpt1: s.finalOpt1,
      finalOpt2: s.finalOpt2,
      finalOpt3: s.finalOpt3,
      finalOpt4: s.finalOpt4,
      finalAns: s.finalAns,
      isQuit,
      category: s.category,
    };
    stopSound(CHANNEL);
    void navigate(ROUTES.finalResult, { replace: true, state: finalState });
  };

  const addFinal = (s: GameState, i: number) => {
    const l = listsRef.current;
    s.finalQues.push(l.questions[i]);
    s.finalOpt1.push(l.option1[i]);
    s.finalOpt2.push(l.option2[i]);
    s.finalOpt3.push(l.option3[i]);
    s.finalOpt4.push(l.option4[i]);
    s.finalAns.push(l.answers[i]);
  };

  const clockTime = () => {
    state().clock = TIMER_SECONDS;
    if (listsRef.current.questions.length == 0) return;
    periodic(1000, (cancel) => {
      if (!mounted.current) return;
      setState((s) => {
        if (s.attemptedQues == 1 || s.qNo > TIMED_QUESTIONS) cancel();
        if (s.clock == 0) {
          s.msg = 'Time Up!!';
          s.isDisabled = true;
          cancel();
          addFinal(s, s.index);
          after(2000, () => goToFinalPage(0));
        } else {
          s.clock = s.clock - 1;
        }
      });
    });
  };

  const nextQues = () => {
    setState((s) => {
      s.isDisabled = false;
      s.revealAnswer = false;
      if (s.ff) s.ffUsed = true;
      s.ff = false;
      if (s.ftq == true && s.ftqUsed == false) {
        s.qNo = s.qNo - 1;
        s.clock = TIMER_SECONDS;
        s.ftqUsed = true;
      } else clockTime();
      s.attemptedQues = 0;
      s.optState = ['idle', 'idle', 'idle', 'idle'];
      s.qNo = s.qNo + 1;
      s.index = s.index + 1;
      s.msg = '';
      playSound(CHANNEL, 'newQuestion', sounds().isNewQuesSound);
      after(4000, () => playSound(CHANNEL, 'timer', sounds().isTimerSound));
    });
  };

  const checkAnswer = (ans: string, val: number, optNo: number) => {
    const l = listsRef.current;
    setState((s) => {
      s.isDisabled = true;
      if (s.ff) s.ffUsed = true;
      s.attemptedQues = 1;
      stopSound(CHANNEL);
      if (ans == l.answers[val]) {
        s.ff = false;
        s.optState[optNo] = 'correct';
        s.msg = 'Correct Answer';
        addFinal(s, val);
        s.totalAmount = amount[s.qNo - 1];
        after(2000, s.qNo < 16 ? nextQues : () => goToFinalPage(0));
      } else {
        s.revealAnswer = true;
        s.msg = 'Wrong Answer';
        addFinal(s, s.index);
        s.wRongAns = `${l.answers[val]}`;
        s.optState[optNo] = 'wrong';
        after(4000, () => goToFinalPage(0));
      }
    });
  };

  useEffect(() => {
    mounted.current = true;
    const pending = timers.current;
    state().category = useDBController.getState().category;
    playSound(CHANNEL, 'newQuestion', sounds().isNewQuesSound);
    after(2000, () => {
      if (listsRef.current.questions.length > 0) playSound(CHANNEL, 'timer', sounds().isTimerSound);
    });
    clockTime();
    return () => {
      mounted.current = false;
      pending.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
      pending.clear();
      stopSound(CHANNEL);
    };
    // Runs once per mount, like initState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeDialog = useCallback(() => setDialog(null), []);
  const s = state();
  const index = s.index;

  const actions = {
    requestLock: (optNo: number) => {
      const opts = [lists.option1, lists.option2, lists.option3, lists.option4][optNo];
      setDialog({ type: 'lock', ans: opts[index], val: index, optNo, lock: 'ABCD'[optNo] });
    },
    confirmLock: () => {
      if (dialog?.type == 'lock') checkAnswer(dialog.ans, dialog.val, dialog.optNo);
      closeDialog();
    },
    audiencePoll: () => {
      if (s.aP) return;
      setState((st) => (st.aP = true));
      setDialog({ type: 'audiencePoll' });
    },
    fiftyFifty: () => {
      if (s.ffUsed || s.ff) return;
      setState((st) => (st.ff = true));
    },
    phoneAFriend: () => {
      if (s.paf) return;
      setState((st) => (st.paf = true));
      setDialog({ type: 'phoneAFriend' });
    },
    flipQuestion: () => {
      if (s.ftq) return;
      setState((st) => {
        st.ftq = true;
        st.isDisabled = true;
        st.revealAnswer = true;
        st.wRongAns = lists.answers[st.index];
        after(2000, nextQues);
      });
    },
    requestQuit: () => setDialog({ type: 'quit', totalAmount: s.totalAmount }),
    confirmQuit: () => {
      if (!mounted.current) return;
      setState((st) => addFinal(st, st.index));
      goToFinalPage(1);
    },
  };

  return { s, lists, index, dialog, closeDialog, actions };
}
