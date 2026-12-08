import { cn } from '@/lib/utils';

const TOTAL = 45;

/** Countdown ring for the timed questions; turns red for the last 10 seconds. */
export function TimerRing({ clock }: { clock: number }) {
  const r = 26;
  const circumference = 2 * Math.PI * r;
  const fraction = Math.max(0, Math.min(1, clock / TOTAL));
  const urgent = clock <= 10;
  return (
    <div className="relative size-16 shrink-0" role="timer" aria-label={`${clock} seconds left`}>
      <svg viewBox="0 0 64 64" className="size-16 -rotate-90" aria-hidden>
        <circle cx={32} cy={32} r={r} fill="none" stroke="var(--border)" strokeWidth={6} />
        <circle
          cx={32}
          cy={32}
          r={r}
          fill="none"
          stroke={urgent ? 'var(--danger)' : 'var(--primary)'}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={`${circumference * fraction} ${circumference}`}
          className="transition-[stroke-dasharray] duration-1000 ease-linear"
        />
      </svg>
      <span className={cn('absolute inset-0 flex items-center justify-center text-lg font-bold tabular-nums', urgent ? 'text-danger' : 'text-foreground')}>
        {clock}
      </span>
    </div>
  );
}
