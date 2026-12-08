import { ChevronRight, ShieldCheck } from 'lucide-react';
import { formatPrize } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { amount } from '@/utils/data';

/** Indexes of the safe stages (₹10,000 and ₹3,20,000). */
const SAFE = new Set([3, 8]);

/** The 16 prizes, top prize first; the current question is highlighted and safe stages are marked. */
export function PrizeLadder({ current }: { current: number }) {
  const rows = amount.map((value, index) => ({ value, index })).reverse();
  return (
    <ol className="flex flex-col gap-1">
      {rows.map(({ value, index }) => {
        const q = index + 1;
        const isCurrent = current === q;
        const passed = q < current;
        return (
          <li
            key={index}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'flex min-h-10 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-200',
              isCurrent && 'bg-gradient-primary font-semibold text-primary-foreground shadow-primary',
              !isCurrent && passed && 'text-muted-foreground',
              !isCurrent && !passed && SAFE.has(index) && 'bg-gold-soft font-semibold text-gold'
            )}
          >
            <span className="w-6 text-right tabular-nums opacity-80">{q}</span>
            <span className="flex w-4 justify-center">
              {isCurrent ? <ChevronRight aria-hidden className="size-4" /> : SAFE.has(index) ? <ShieldCheck aria-label="Safe stage" className="size-4" /> : null}
            </span>
            <span className="ml-auto tabular-nums">{formatPrize(value)}</span>
          </li>
        );
      })}
    </ol>
  );
}
