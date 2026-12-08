import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, CircleQuestionMark, CircleX, DoorOpen, House, ListOrdered, Timer } from 'lucide-react';
import { useNavigate } from 'react-router';
import AlertDialog from '@/components/AlertDialog';
import Drawer from '@/components/Drawer';
import { Lifelines } from '@/components/game/Lifelines';
import { OptionButton, type OptionState } from '@/components/game/OptionButton';
import { PrizeLadder } from '@/components/game/PrizeLadder';
import { TimerRing } from '@/components/game/TimerRing';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/state';
import { useGameEngine } from '@/hooks/useGameEngine';
import { categoryLabel } from '@/lib/categories';
import { ROUTES } from '@/lib/navigation';
import { formatPrize, formatRupees } from '@/lib/stats';
import { useDBController } from '@/services/db_controller';
import { PhoneAFriend } from '@/ui/Home/Lifelines/PAF';
import { AudiencePoll } from '@/ui/Home/Lifelines/audiencePoll';
import { amount } from '@/utils/data';
import { showInstruction } from '@/utils/methods';

const MESSAGE_STYLE = {
  'Correct Answer': { icon: CircleCheck, className: 'border-success/30 bg-success-soft text-success' },
  'Wrong Answer': { icon: CircleX, className: 'border-danger/30 bg-danger-soft text-danger' },
  'Time Up!!': { icon: Timer, className: 'border-danger/30 bg-danger-soft text-danger' },
} as const;

export default function GameScreen() {
  const navigate = useNavigate();
  const status = useDBController((st) => st.status);
  const { s, lists, index, dialog, closeDialog, actions } = useGameEngine();
  const [ladderOpen, setLadderOpen] = useState(false);
  const { questions, answers } = lists;

  if (questions.length == 0) {
    return status === 'loading' ? (
      <div role="status" aria-label="Loading questions" className="flex flex-col gap-4">
        <Skeleton className="h-24" />
        <Skeleton className="h-32" />
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-14" />)}
        </div>
      </div>
    ) : (
      <EmptyState
        icon={<House aria-hidden />}
        title="No game in progress"
        description="Pick a category or press Play on the home page to load a fresh set of 16 questions."
        action={<Button onClick={() => void navigate(ROUTES.home, { replace: true })}>Home</Button>}
      />
    );
  }

  const options = s.ff
    ? [lists.fOp1, lists.fOp2, lists.fOp3, lists.fOp4].map((l) => l[index])
    : [lists.option1, lists.option2, lists.option3, lists.option4].map((l) => l[index]);
  const fullOptions = [lists.option1, lists.option2, lists.option3, lists.option4].map((l) => l[index]);
  const optionState = (i: number): OptionState =>
    s.optState[i] !== 'idle' ? s.optState[i] : s.revealAnswer && s.msg !== '' && fullOptions[i] === answers[index] ? 'reveal' : 'idle';
  const message = s.msg ? MESSAGE_STYLE[s.msg] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <Card className="flex items-center gap-4 p-4">
          {s.qNo <= 4 ? <TimerRing clock={s.clock} /> : null}
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted-foreground">
              Question {s.qNo} of 16 · {categoryLabel(s.category)}
            </p>
            <p className="text-lg font-bold tracking-tight">
              Playing for <span className="text-gold">{formatPrize(amount[Math.min(s.qNo, 16) - 1])}</span>
            </p>
          </div>
          <Button variant="outline" size="icon" aria-label="Help" title="Help" onClick={() => void showInstruction()}>
            <CircleQuestionMark aria-hidden />
          </Button>
          <Button variant="outline" size="icon" className="lg:hidden" aria-label="Prize ladder" title="Prize ladder" onClick={() => setLadderOpen(true)}>
            <ListOrdered aria-hidden />
          </Button>
        </Card>

        <AnimatePresence mode="wait">
          <motion.div key={index} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }}>
            <Card className="bg-gradient-hero p-5 sm:p-7">
              <Badge tone="primary">Question {s.qNo}</Badge>
              <h1 className="mt-3 text-xl leading-snug font-semibold text-balance sm:text-2xl">{questions[index]}</h1>
            </Card>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {options.map((text, i) => (
                <OptionButton key={i} letter={'ABCD'[i]} text={text} state={optionState(i)} disabled={s.isDisabled} onSelect={() => actions.requestLock(i)} />
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        <div aria-live="polite" className="min-h-6">
          <AnimatePresence>
            {message && (
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border p-3 text-center font-semibold ${message.className}`}
              >
                <message.icon aria-hidden className="size-5" />
                <span>{s.msg}</span>
                {s.revealAnswer && <span className="font-normal text-foreground">Correct Answer: {s.wRongAns}</span>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <Lifelines
          disabled={s.isDisabled}
          buttons={[
            { used: s.aP, onUse: actions.audiencePoll },
            { used: s.ff || s.ffUsed, onUse: actions.fiftyFifty },
            { used: s.paf, onUse: actions.phoneAFriend },
            { used: s.ftq, onUse: actions.flipQuestion },
          ]}
        />

        <Card className="flex items-center justify-between gap-4 p-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase">Total winnings</p>
            <p className="text-2xl font-bold tracking-tight text-gold" aria-label={`Total: ${formatRupees(s.totalAmount)}`}>
              <AnimatedNumber value={s.totalAmount} format={formatRupees} />
            </p>
          </div>
          <Button variant="danger-outline" disabled={s.isDisabled} onClick={actions.requestQuit}>
            <DoorOpen aria-hidden />
            Quit
          </Button>
        </Card>
      </div>

      <aside className="hidden lg:block">
        <Card className="sticky top-24 p-3">
          <h2 className="px-2 pt-1 pb-2 text-sm font-semibold text-muted-foreground">Prize ladder</h2>
          <PrizeLadder current={s.qNo} />
        </Card>
      </aside>

      <Drawer open={ladderOpen} onClose={() => setLadderOpen(false)} label="Prize ladder">
        <PrizeLadder current={s.qNo} />
      </Drawer>

      <AlertDialog
        open={dialog?.type == 'lock'}
        onDismiss={closeDialog}
        title={dialog?.type == 'lock' ? `Lock Option ${dialog.lock}?` : ''}
        description={dialog?.type == 'lock' ? `“${dialog.ans}” will be your final answer.` : undefined}
        actions={
          <>
            <Button variant="outline" onClick={closeDialog}>No</Button>
            <Button onClick={actions.confirmLock}>Yes, lock it</Button>
          </>
        }
      />
      <AlertDialog
        open={dialog?.type == 'quit'}
        onDismiss={closeDialog}
        icon={<DoorOpen aria-hidden />}
        title="Do you really want to Quit?"
        description={`Current Amount : ${formatRupees(dialog?.type == 'quit' ? dialog.totalAmount : s.totalAmount)}. You keep it all if you walk away now.`}
        actions={
          <>
            <Button variant="outline" onClick={closeDialog}>No, keep playing</Button>
            <Button variant="danger" onClick={actions.confirmQuit}>Yes, quit</Button>
          </>
        }
      />
      <AudiencePoll open={dialog?.type == 'audiencePoll'} onClose={closeDialog} op1={lists.aOp1[index]} op2={lists.aOp2[index]} op3={lists.aOp3[index]} op4={lists.aOp4[index]} />
      <PhoneAFriend
        open={dialog?.type == 'phoneAFriend'}
        onClose={closeDialog}
        ques={questions[index]}
        opt1={lists.option1[index]}
        opt2={lists.option2[index]}
        opt3={lists.option3[index]}
        opt4={lists.option4[index]}
        answ={answers[index]}
      />
    </div>
  );
}
