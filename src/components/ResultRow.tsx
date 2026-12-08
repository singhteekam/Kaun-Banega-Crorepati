import { motion } from 'motion/react';
import { Avatar } from '@/components/ui/avatar';
import { categoryLabel } from '@/lib/categories';
import { formatRupees } from '@/lib/stats';
import type { GameResult } from '@/lib/types';
import { cn } from '@/lib/utils';

/** One finished game in a list: rank (optional), player, when and which category, and the amount won. */
export function ResultRow({ result, rank, index }: { result: GameResult; rank?: number; index: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 10) * 0.03, duration: 0.2 }}
      className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-soft transition-colors hover:bg-muted/50 sm:gap-4 sm:p-4"
    >
      {rank != null && (
        <span className={cn('w-7 shrink-0 text-center text-sm font-bold tabular-nums', rank <= 3 ? 'text-gold' : 'text-muted-foreground')}>
          #{rank}
        </span>
      )}
      <Avatar name={result.Name ?? 'Player'} src={result.PhotoURL} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{result.Name ?? 'Player'}</p>
        <p className="truncate text-sm text-muted-foreground">
          {categoryLabel(result.Category)} · {result.Date} {result.Time}
        </p>
      </div>
      <p className="shrink-0 font-bold tabular-nums">{formatRupees(result.Amount)}</p>
    </motion.li>
  );
}
