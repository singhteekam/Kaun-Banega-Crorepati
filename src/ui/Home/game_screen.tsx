import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useShallow } from 'zustand/react/shallow';
import AlertDialog from '@/components/AlertDialog';
import AppBar from '@/components/AppBar';
import CircularProgressIndicator from '@/components/CircularProgressIndicator';
import Drawer from '@/components/Drawer';
import ElevatedButton from '@/components/ElevatedButton';
import { useAuthController } from '@/services/auth_controller';
import { useDBController, type QuestionLists } from '@/services/db_controller';
import { PhoneAFriend } from '@/ui/Home/Lifelines/PAF';
import { AudiencePoll } from '@/ui/Home/Lifelines/audiencePoll';
import type { FinalPageState } from '@/ui/Home/finalPage';
import { AmountDrawer } from '@/utils/amountDrawer';
import { Buttons } from '@/utils/buttons';
import { amount } from '@/utils/data';
import { showInstruction } from '@/utils/methods';

const OPT_COLOR = '#54BAAE'; // Color(0xFF54BAAE)
const GREEN = '#4CAF50'; // Colors.green
const WRONG = '#AF0C0C'; // Color(0xFFAF0C0C)
const LIFELINE_BORDER = '#00EAD9';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

// Material icons used by the AppBar (Icons.menu, Icons.help).
const MENU_ICON = 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z';
const HELP_ICON =
  'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z';

// `static AudioPlayer audioPlayer` + AudioCache(fixedPlayer): one shared <audio> element; play() replaces the source.
let audioPlayer: HTMLAudioElement | null = null;
function audioCachePlay(file: string, volume: number) {
  if (typeof Audio === 'undefined') return;
  audioPlayer ??= new Audio();
  try {
    audioPlayer.src = asset(`assets/${file}`);
    audioPlayer.volume = volume;
    void Promise.resolve(audioPlayer.play()).catch(() => {});
  } catch {
    // Playback not available (e.g. no media support): the game goes on silently.
  }
}
function audioPlayerStop() {
  if (!audioPlayer) return;
  audioPlayer.pause();
  audioPlayer.currentTime = 0;
}

type OpenDialog =
  | { type: 'lock'; ans: string; val: number; optNo: number; lock: string }
  | { type: 'quit'; totalAmount: number }
  | { type: 'audiencePoll'; op1: number; op2: number; op3: number; op4: number }
  | { type: 'phoneAFriend'; ques: string; opt1: string; opt2: string; opt3: string; opt4: string; answ: string };

// The mutable fields of _GameScreenState. Timers read and change them like the Dart closures did;
// `setState` applies a change and re-renders.
interface GameState {
  text: string;
  finalQues: string[];
  finalOpt1: string[];
  finalOpt2: string[];
  finalOpt3: string[];
  finalOpt4: string[];
  finalAns: string[];
  msg: string;
  wRongAns: string;
  index: number;
  qNo: number;
  totalAmount: number;
  clock: number;
  attemptedQues: number;
  correctOrwrongColor: string | null;
  optColor: string[];
  aP: boolean;
  ff: boolean;
  paf: boolean;
  ftq: boolean;
  ftqUsed: boolean;
  ffUsed: boolean;
  audPoll: string;
  fifty: string;
  phoneAFriend: string;
  flipQues: string;
  category: string;
  isDisabled: boolean;
}

const initialState = (): GameState => ({
  text: '',
  finalQues: [],
  finalOpt1: [],
  finalOpt2: [],
  finalOpt3: [],
  finalOpt4: [],
  finalAns: [],
  msg: '',
  wRongAns: '',
  index: 0,
  qNo: 1,
  totalAmount: 0,
  clock: 45,
  attemptedQues: 0,
  correctOrwrongColor: null,
  optColor: [OPT_COLOR, OPT_COLOR, OPT_COLOR, OPT_COLOR],
  aP: false,
  ff: false,
  paf: false,
  ftq: false,
  ftqUsed: false,
  ffUsed: false,
  // Lifelines path. The file on disk is "audPoll.png" (the Dart code asks for "AudPoll.png").
  audPoll: 'assets/lifelines/audPoll.png',
  fifty: 'assets/lifelines/50fifty.png',
  phoneAFriend: 'assets/lifelines/PAF_LL.png',
  flipQues: 'assets/lifelines/flip.png',
  category: '',
  isDisabled: false,
});

/** GameScreen(questions, option1..4, answers, fOp1..4, aOp1..4): the lists come from DBController. */
export default function GameScreen() {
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

  const g = useRef<GameState>(null as unknown as GameState);
  g.current ??= initialState();
  const [, rerender] = useReducer((x: number) => x + 1, 0);
  const mounted = useRef(false);
  const timers = useRef(new Set<number>());
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const setState = (fn: (s: GameState) => void) => {
    fn(g.current);
    rerender();
  };

  // Timer(Duration, fn) / Timer.periodic: tracked so they are cancelled when the screen goes away.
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

  // Navigator.popUntil(isFirst) (closes any open dialog) + pushReplacement(FinalPage(...)).
  const goToFinalPage = (isQuit: number) => {
    const s = g.current;
    setDialog(null);
    setDrawerOpen(false);
    const state: FinalPageState = {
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
    void navigate('/FinalPage', { replace: true, state });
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

  const initial = () => {
    const l = listsRef.current;
    // questions![0] throws a RangeError on an empty list in Dart: nothing changes and no timer sound plays.
    if (l.questions.length == 0) {
      console.error('RangeError (index): Invalid value: Valid value range is empty: 0');
      return;
    }
    setState((s) => {
      s.text =
        l.questions[0] +
        '? Option A: ' +
        l.option1[0] +
        '? Option B: ' +
        l.option2[0] +
        '? Option C: ' +
        l.option3[0] +
        '? Option D:' +
        l.option4[0];
    });

    audioCachePlay('timer.mp3', useAuthController.getState().isTimerSound ? 1 : 0);
  };

  const checkAnswer = (ans: string, val: number, optNo: number) => {
    const l = listsRef.current;
    setState((s) => {
      s.isDisabled = true;
      if (s.ff) {
        s.ffUsed = true;
      }
      s.attemptedQues = 1;
      if (ans == l.answers[val]) {
        if (s.ff) s.ff = false;
        s.optColor[optNo] = GREEN;
        s.correctOrwrongColor = GREEN;
        s.msg = 'Correct Answer';
        s.finalQues.push(l.questions[val]);
        s.finalOpt1.push(l.option1[val]);
        s.finalOpt2.push(l.option2[val]);
        s.finalOpt3.push(l.option3[val]);
        s.finalOpt4.push(l.option4[val]);
        s.finalAns.push(l.answers[val]);
        s.totalAmount = amount[s.qNo - 1];
        audioPlayerStop();
        if (s.qNo < 16) {
          after(2000, nextQues);
        } else {
          after(2000, () => {
            goToFinalPage(0);
            audioPlayerStop();
          });
        }
      } else {
        s.correctOrwrongColor = WRONG;
        s.msg = 'Wrong Answer';
        addFinal(s, s.index);
        const corr = l.answers[val];
        s.wRongAns = `${corr}`;
        s.optColor[optNo] = WRONG;
        audioPlayerStop();

        after(4000, () => {
          goToFinalPage(0);
          audioPlayerStop();
        });
      }
    });
  };

  const clockTime = () => {
    g.current.clock = 45;
    // questions.length == 0: no countdown (the Dart code only builds an unused spinner here).
    if (listsRef.current.questions.length == 0) return;
    periodic(1000, (cancel) => {
      if (!mounted.current) return;
      setState((s) => {
        if (s.attemptedQues == 1 || s.qNo > 4) cancel();
        if (s.clock == 0) {
          s.msg = 'Time Up!!';
          cancel();
          addFinal(s, s.index);
          after(2000, () => {
            goToFinalPage(0);
            audioPlayerStop();
          });
        } else {
          s.clock = s.clock - 1;
        }
        console.log(`${s.clock}`);
      });
    });
  };

  const nextQues = () => {
    const l = listsRef.current;
    setState((s) => {
      s.isDisabled = false;
      s.correctOrwrongColor = GREEN;
      if (s.ff) {
        s.ffUsed = true;
      }
      if (s.ff) s.ff = false;
      if (s.ftq == true && s.ftqUsed == false) {
        s.qNo = s.qNo - 1;
        s.clock = 45;
        s.ftqUsed = true;
      } else clockTime();
      s.attemptedQues = 0;
      s.optColor[0] = OPT_COLOR;
      s.optColor[1] = OPT_COLOR;
      s.optColor[2] = OPT_COLOR;
      s.optColor[3] = OPT_COLOR;
      const i = s.ftq ? s.qNo + 1 : s.qNo;
      s.text =
        l.questions[i] +
        '? Option A: ' +
        l.option1[i] +
        '? Option B: ' +
        l.option2[i] +
        '? Option C: ' +
        l.option3[i] +
        '? Option D: ' +
        l.option4[i];
      s.qNo = s.qNo + 1;
      s.index = s.index + 1;
      s.msg = '';
      audioCachePlay('KbcNewQues.mp3', useAuthController.getState().isNewQuesSound ? 1 : 0);
      after(4000, nextQuesVoice);
    });
  };

  const nextQuesVoice = () => {
    setState(() => {
      audioCachePlay('timer.mp3', useAuthController.getState().isTimerSound ? 1 : 0);
    });
  };

  // initState; the cleanup is dispose (cancel the timers, stop the sound).
  useEffect(() => {
    mounted.current = true;
    const pending = timers.current;
    const db = useDBController.getState();
    console.log('Db is: ' + db.category);
    g.current.category = db.category;
    console.log(listsRef.current.questions.length);
    audioCachePlay('KbcNewQues.mp3', useAuthController.getState().isNewQuesSound ? 1 : 0);
    after(2000, initial);
    clockTime();
    return () => {
      mounted.current = false;
      pending.forEach((id) => {
        window.clearTimeout(id);
        window.clearInterval(id);
      });
      pending.clear();
      audioPlayerStop();
    };
    // Runs once per mount, like initState.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeDialog = useCallback(() => setDialog(null), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const s = g.current;
  const { questions, option1, option2, option3, option4, answers, fOp1, fOp2, fOp3, fOp4, aOp1, aOp2, aOp3, aOp4 } =
    lists;
  const index = s.index;

  const checkAnswerPopUp = (ans: string, val: number, optNo: number, lock: string) =>
    setDialog({ type: 'lock', ans, val, optNo, lock });

  const _audiencePoll = () =>
    setDialog({ type: 'audiencePoll', op1: aOp1[index], op2: aOp2[index], op3: aOp3[index], op4: aOp4[index] });

  const _phoneAFriend = () =>
    setDialog({
      type: 'phoneAFriend',
      ques: questions[index],
      opt1: option1[index],
      opt2: option2[index],
      opt3: option3[index],
      opt4: option4[index],
      answ: answers[index],
    });

  const _quit = () => setDialog({ type: 'quit', totalAmount: s.totalAmount });

  const quitYes = () => {
    if (!mounted.current) return;
    setState((st) => {
      addFinal(st, st.index);
      audioPlayerStop();
    });
    goToFinalPage(1);
    audioPlayerStop();
  };

  const lifelines: { label: string; image: string; onTap: () => void }[] = [
    {
      label: 'Audience Poll',
      image: s.audPoll,
      onTap: () => {
        if (s.aP) {
          // You don't have Audience Poll lifeline
        } else {
          setState((st) => {
            st.aP = true;
            st.audPoll = 'assets/lifelines/AudPoll_used.png';
          });
          _audiencePoll();
        }
      },
    },
    {
      label: '50:50',
      image: s.fifty,
      onTap: () => {
        if (s.ffUsed) {
          // You don't have 50-50 lifeline
        } else {
          setState((st) => {
            st.ff = true;
            st.fifty = 'assets/lifelines/50fifty_used.png';
          });
        }
      },
    },
    {
      label: 'Phone Help',
      image: s.phoneAFriend,
      onTap: () => {
        if (s.paf) {
          // You don't have Phone a Friend lifeline
        } else {
          setState((st) => {
            st.paf = true;
            st.phoneAFriend = 'assets/lifelines/PAF_LL_used.png';
          });
          _phoneAFriend();
        }
      },
    },
    {
      label: 'Flip the question',
      image: s.flipQues,
      onTap: () => {
        if (s.ftq) {
          // You don't have Flip the question lifeline
        } else {
          setState((st) => {
            st.ftq = true;
            st.isDisabled = true;

            st.correctOrwrongColor = WRONG;
            st.wRongAns = answers[st.index];
            st.flipQues = 'assets/lifelines/flip_used.png';

            after(2000, nextQues);
          });
        }
      },
    },
  ];

  const iconButton =
    'flex size-12 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/4 focus-visible:bg-white/12 focus-visible:outline-none active:bg-white/16';

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar
        title="Brain Quiz"
        centerTitle
        leading={
          <button
            type="button"
            aria-label="Open navigation menu"
            title="Open navigation menu"
            className={iconButton}
            onClick={() => setDrawerOpen(true)}
          >
            <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden="true">
              <path d={MENU_ICON} />
            </svg>
          </button>
        }
        actions={
          <button type="button" aria-label="Help" title="Help" className={iconButton} onClick={() => void showInstruction()}>
            <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden="true">
              <path d={HELP_ICON} />
            </svg>
          </button>
        }
      />

      <Drawer open={drawerOpen} onClose={closeDrawer} label="Prize amounts">
        <AmountDrawer drawerQues={s.qNo} />
      </Drawer>

      {questions.length == 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center">
          <CircularProgressIndicator />
          {/* Get.off(HomePage()) */}
          <ElevatedButton onClick={() => void navigate('/HomePage', { replace: true })}>Home</ElevatedButton>
        </div>
      ) : (
        <div className="flex flex-col p-3 text-[14px] leading-[normal]">
          {s.qNo < 5 ? <ClockIndicator clock={s.clock} /> : <div>{'​'}</div>}
          <div className="h-[30px] shrink-0" />
          <div className="rounded-[8px] bg-[#00796B] p-[5px] text-[18.2px] text-white shadow-[0_1px_5px_0_#000]">
            {`${s.qNo}.` + questions[index]}
          </div>

          <div className="h-[10px] shrink-0" />

          {(['A', 'B', 'C', 'D'] as const).map((lock, optNo) => {
            const opts = [option1, option2, option3, option4][optNo];
            const fOps = [fOp1, fOp2, fOp3, fOp4][optNo];
            return (
              <Buttons
                key={lock}
                callback={
                  s.isDisabled
                    ? undefined
                    : () => {
                        checkAnswerPopUp(opts[index], index, optNo, lock);
                      }
                }
                optColor={s.optColor[optNo]}
                fOp1={`${lock} : ` + fOps[index]}
                llType={s.ff}
                option={`${lock} : ` + opts[index]}
              />
            );
          })}

          <div className="flex justify-center" aria-live="polite">
            {s.msg == 'Correct Answer' ? (
              <div className="rounded-[5px] border-[2.5px] border-[#4CAF50]">
                <div
                  className="p-[3px] text-[16.8px] font-bold"
                  style={{ color: s.correctOrwrongColor ?? undefined }}
                >
                  {s.msg}
                </div>
              </div>
            ) : (
              <div className="text-[21px] font-bold" style={{ color: s.correctOrwrongColor ?? undefined }}>
                {s.msg || '​'}
              </div>
            )}
          </div>

          <div className="h-[5px] shrink-0" />

          {s.correctOrwrongColor == WRONG ? (
            <div className="flex justify-center">
              <div className="rounded-[5px] border-[2.5px] border-[#4CAF50]">
                <div className="p-[3px] text-[16.8px] text-[#4CAF50]">{`Correct Answer: ${s.wRongAns}`}</div>
              </div>
            </div>
          ) : (
            <div>{'​'}</div>
          )}

          <div className="h-2 shrink-0" />

          {/* Lifelines */}
          <div className="flex flex-wrap justify-evenly gap-y-[5px]">
            {lifelines.map((l) => (
              <div
                key={l.label}
                role="button"
                aria-label={l.label}
                aria-disabled={s.isDisabled || undefined}
                tabIndex={s.isDisabled ? undefined : 0}
                onClick={s.isDisabled ? undefined : l.onTap}
                onKeyDown={(e) => {
                  if (!s.isDisabled && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    l.onTap();
                  }
                }}
                className={`flex size-[20vw] items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00EAD9] ${s.isDisabled ? '' : 'cursor-pointer'}`}
              >
                <div
                  className="size-full rounded-full border-[3px] bg-size-[100%_100%] bg-origin-border bg-center bg-no-repeat"
                  style={{ borderColor: LIFELINE_BORDER, backgroundImage: `url("${asset(l.image)}")` }}
                />
              </div>
            ))}
          </div>

          <div className="h-[50px] shrink-0" />

          {/* ListTile(title: ElevatedButton("Quit")) */}
          <div className="flex min-h-14 items-center px-4">
            <span className="inline-flex h-12 items-center">
              <button
                type="button"
                disabled={s.isDisabled}
                onClick={s.isDisabled ? undefined : () => _quit()}
                className="min-h-9 min-w-16 rounded-[8px] border-[2.5px] border-[#AF0C0C] bg-transparent px-4 text-[21px] leading-[normal] text-[#AF0C0C] shadow-[0_10px_13px_-6px_rgba(0,0,0,0.2),0_20px_31px_3px_rgba(0,0,0,0.14),0_8px_38px_7px_rgba(0,0,0,0.12)] transition-colors duration-200 not-disabled:cursor-pointer not-disabled:hover:bg-white/8 not-disabled:focus-visible:bg-white/24 not-disabled:active:bg-white/24 focus-visible:outline-none"
              >
                Quit
              </button>
            </span>
          </div>

          <div className="h-[10px] shrink-0" />

          {/* Card(color: 0xFF1d3c45) */}
          <div className="m-1 flex justify-center rounded-[4px] bg-[#1d3c45] shadow-[0_2px_1px_-1px_rgba(0,0,0,0.2),0_1px_1px_0_rgba(0,0,0,0.14),0_1px_3px_0_rgba(0,0,0,0.12)]">
            <div className="p-1 text-[23.8px] font-bold text-white">{'Total: ₹ ' + `${s.totalAmount}`}</div>
          </div>
        </div>
      )}

      <AlertDialog
        open={dialog?.type == 'lock'}
        onDismiss={closeDialog}
        title={dialog?.type == 'lock' ? `Lock Option ${dialog.lock}?` : ''}
        actions={
          <>
            <ElevatedButton onClick={closeDialog}>No</ElevatedButton>
            <ElevatedButton
              onClick={() => {
                if (dialog?.type == 'lock') checkAnswer(dialog.ans, dialog.val, dialog.optNo);
                closeDialog();
              }}
            >
              Yes
            </ElevatedButton>
          </>
        }
      />

      <AlertDialog
        open={dialog?.type == 'quit'}
        onDismiss={closeDialog}
        title="Do you really want to Quit?"
        content={<p>{`Current Amount : ₹ ${dialog?.type == 'quit' ? dialog.totalAmount : s.totalAmount}`}</p>}
        actions={
          <>
            <ElevatedButton onClick={closeDialog}>No</ElevatedButton>
            <ElevatedButton onClick={quitYes}>Yes</ElevatedButton>
          </>
        }
      />

      <AudiencePoll
        open={dialog?.type == 'audiencePoll'}
        onClose={closeDialog}
        op1={dialog?.type == 'audiencePoll' ? dialog.op1 : undefined}
        op2={dialog?.type == 'audiencePoll' ? dialog.op2 : undefined}
        op3={dialog?.type == 'audiencePoll' ? dialog.op3 : undefined}
        op4={dialog?.type == 'audiencePoll' ? dialog.op4 : undefined}
      />

      <PhoneAFriend
        open={dialog?.type == 'phoneAFriend'}
        onClose={closeDialog}
        ques={dialog?.type == 'phoneAFriend' ? dialog.ques : undefined}
        opt1={dialog?.type == 'phoneAFriend' ? dialog.opt1 : undefined}
        opt2={dialog?.type == 'phoneAFriend' ? dialog.opt2 : undefined}
        opt3={dialog?.type == 'phoneAFriend' ? dialog.opt3 : undefined}
        opt4={dialog?.type == 'phoneAFriend' ? dialog.opt4 : undefined}
        answ={dialog?.type == 'phoneAFriend' ? dialog.answ : undefined}
      />
    </div>
  );
}

// CircularPercentIndicator(radius: 60, lineWidth: 5, percent: clock * 0.02222), drawn from the top, clockwise.
function ClockIndicator({ clock }: { clock: number }) {
  const r = 60 - 5 / 2;
  const circumference = 2 * Math.PI * r;
  const percent = clock * 0.02222;
  return (
    <div
      className="relative mx-auto size-[120px] shrink-0"
      role="timer"
      aria-label={`${clock} seconds left`}
    >
      <svg viewBox="0 0 120 120" width={120} height={120} className="-rotate-90" aria-hidden="true">
        <circle cx={60} cy={60} r={r} fill="none" stroke="#001718" strokeWidth={5} />
        <circle
          cx={60}
          cy={60}
          r={r}
          fill="none"
          stroke="#00ead9"
          strokeWidth={5}
          strokeDasharray={`${circumference * percent} ${circumference}`}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[28px] font-bold text-[#00ead9]">
        {clock}
      </span>
    </div>
  );
}
