import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type OptionState = 'idle' | 'correct' | 'wrong' | 'reveal';

const STATE_CLASSES: Record<OptionState, string> = {
  idle: 'border-border bg-card hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lift',
  correct: 'animate-pop border-success bg-success text-success-foreground shadow-lift',
  wrong: 'animate-shake border-danger bg-danger text-danger-foreground shadow-lift',
  reveal: 'border-success bg-success-soft ring-4 ring-success/20',
};

/** One answer option (A–D). Empty text means 50:50 removed it. */
export function OptionButton({
  letter,
  text,
  state,
  disabled,
  onSelect,
}: {
  letter: string;
  text: string;
  state: OptionState;
  disabled: boolean;
  onSelect: () => void;
}) {
  const removed = text.trim() === '';
  const solid = state === 'correct' || state === 'wrong';
  return (
    <button
      type="button"
      aria-label={removed ? `${letter} : removed by 50:50` : `${letter} : ${text}`}
      disabled={disabled || removed}
      onClick={onSelect}
      className={cn(
        'flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl border p-3 text-left font-medium shadow-soft transition-[transform,box-shadow,border-color,background-color] duration-200 disabled:cursor-default',
        STATE_CLASSES[state],
        removed && 'border-dashed opacity-45 shadow-none',
        disabled && state === 'idle' && !removed && 'hover:translate-y-0 hover:border-border hover:shadow-soft'
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold',
          solid ? 'bg-current/15' : state === 'reveal' ? 'bg-success text-success-foreground' : 'bg-primary-soft text-primary-soft-foreground'
        )}
      >
        {state === 'correct' || state === 'reveal' ? <Check className="size-4" /> : state === 'wrong' ? <X className="size-4" /> : letter}
      </span>
      <span className={cn('min-w-0 flex-1 break-words', removed && 'text-muted-foreground')}>{removed ? '—' : text}</span>
    </button>
  );
}
