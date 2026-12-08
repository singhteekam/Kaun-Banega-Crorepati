import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, CircleCheck, House, LoaderCircle, LogIn, PartyPopper, RefreshCw, Trophy } from 'lucide-react';
import { Navigate, useLocation } from 'react-router';
import { Avatar } from '@/components/ui/avatar';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Section } from '@/components/ui/page-header';
import { EmptyState } from '@/components/ui/state';
import type { FinalPageState } from '@/hooks/useGameEngine';
import { saveResult } from '@/lib/api';
import { categoryLabel } from '@/lib/categories';
import { auth } from '@/lib/firebase';
import { ROUTES } from '@/lib/navigation';
import { formatRupees } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { describeError, showErrorToast } from '@/stores/snackbar';

export type { FinalPageState } from '@/hooks/useGameEngine';

// The won amount drops to the last safe stage when the game ended without quitting.
export function finalAmount(amount: number, isQuit: number): number {
  if (isQuit == 0) {
    if (amount < 500000000 && amount > 320000) return 320000;
    else if (amount > 10000 && amount < 320000) return 10000;
    else if (amount < 10000) return 0;
  }
  return amount;
}

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export default function FinalPage() {
  const state = useLocation().state as FinalPageState | null;
  // Only reachable from GameScreen; opened directly (reload / deep link) there is no game to show.
  if (!state) return <Navigate to={ROUTES.home} replace />;
  return <FinalPageView {...state} />;
}

function SaveStatusBadge({ status, onRetry }: { status: SaveStatus; onRetry: () => void }) {
  if (status === 'saving')
    return (
      <Badge tone="neutral">
        <LoaderCircle aria-hidden className="animate-spin" />
        Saving your result…
      </Badge>
    );
  if (status === 'saved')
    return (
      <Badge tone="success">
        <CircleCheck aria-hidden />
        Saved to My results
      </Badge>
    );
  if (status === 'error')
    return (
      <Button size="sm" variant="danger-outline" onClick={onRetry}>
        <RefreshCw aria-hidden />
        Not saved. Retry
      </Button>
    );
  return null;
}

function FinalPageView(props: FinalPageState) {
  const { quesAttempted, finalQues, finalOpt1, finalOpt2, finalOpt3, finalOpt4, finalAns, isQuit, category } = props;
  const [amount] = useState(() => finalAmount(props.amount, isQuit));
  const [user] = useState(() => auth.currentUser);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(user ? 'saving' : 'idle');
  const started = useRef(false);

  const save = useCallback(async () => {
    if (!user) return;
    setSaveStatus('saving');
    try {
      await saveResult(user, amount, category);
      setSaveStatus('saved');
    } catch (e) {
      setSaveStatus('error');
      showErrorToast('Your result wasn’t saved', describeError(e), () => void save());
    }
  }, [user, amount, category]);

  // Guarded so StrictMode does not save the result twice.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void save();
  }, [save]);

  const won = amount > 0;

  return (
    <div>
      <motion.section
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-border bg-gradient-hero px-6 py-10 text-center shadow-soft sm:py-14"
      >
        <div aria-hidden className="absolute -top-16 left-1/2 size-72 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative flex flex-col items-center">
          <Avatar name={user?.displayName ?? 'Guest user'} src={user?.photoURL} className="size-20 text-xl ring-4" />
          <Badge tone={won ? 'gold' : 'neutral'} className="mt-5">
            {won ? <PartyPopper aria-hidden /> : <Trophy aria-hidden />}
            {isQuit ? 'You walked away' : won ? 'Well played' : 'Better luck next time'}
          </Badge>
          <p className="mt-4 text-sm font-medium text-muted-foreground">Total Amount</p>
          <p className="text-4xl font-bold tracking-tight text-gold sm:text-6xl">
            <AnimatedNumber value={amount} format={formatRupees} duration={1.4} />
          </p>
          <p className="mt-3 text-muted-foreground">
            Questions Attempted: {String(quesAttempted)} · {categoryLabel(category)}
          </p>
          <div className="mt-4 min-h-9">
            {user ? (
              <SaveStatusBadge status={saveStatus} onRetry={() => void save()} />
            ) : (
              <p className="text-sm text-muted-foreground">Guest games aren’t saved. Sign in to keep your winnings.</p>
            )}
          </div>
          <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink to={ROUTES.home} replace size="lg">
              <House aria-hidden />
              Play Again
            </ButtonLink>
            {!user && (
              <ButtonLink to={ROUTES.signIn}variant="outline" size="lg">
                <LogIn aria-hidden />
                Sign in
              </ButtonLink>
            )}
          </div>
        </div>
      </motion.section>

      <Section title="Review your answers" description="Every question from this game with the right answer marked.">
        {finalQues.length === 0 ? (
          <EmptyState icon={<Trophy aria-hidden />} title="No questions answered" description="This game ended before the first question. Press Play Again to start a new one." />
        ) : (
          <ol className="flex flex-col gap-4">
            {finalQues.map((ques, index) => {
              const opts = [finalOpt1[index], finalOpt2[index], finalOpt3[index], finalOpt4[index]];
              return (
                <li key={index}>
                <Card className="p-5">
                  <p className="font-semibold">
                    <span className="mr-2 text-muted-foreground">{index + 1}.</span>
                    {ques}
                  </p>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {opts.map((opt, i) => {
                      const correct = opt === finalAns[index];
                      return (
                        <li
                          key={i}
                          className={cn(
                            'flex items-center gap-2 rounded-xl border px-3 py-2 text-sm',
                            correct ? 'border-success/40 bg-success-soft font-medium text-success' : 'border-border text-muted-foreground'
                          )}
                        >
                          <span className="font-semibold">{'ABCD'[i]}.</span>
                          <span className="flex-1">{opt}</span>
                          {correct && <Check aria-label="Correct answer" className="size-4" />}
                        </li>
                      );
                    })}
                  </ul>
                  <p className="sr-only">Ans: {finalAns[index]}</p>
                </Card>
                </li>
              );
            })}
          </ol>
        )}
      </Section>
    </div>
  );
}
