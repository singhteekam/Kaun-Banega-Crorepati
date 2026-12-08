import { motion } from 'motion/react';
import { Crown } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { formatRupees } from '@/lib/stats';
import type { GameResult } from '@/lib/types';
import { cn } from '@/lib/utils';

const PLACES = [
  { rank: 2, height: 'h-20 sm:h-24', order: 'order-1' },
  { rank: 1, height: 'h-28 sm:h-32', order: 'order-2' },
  { rank: 3, height: 'h-16 sm:h-20', order: 'order-3' },
];

/** Top three players on stepped blocks, the winner in the middle. */
export function Podium({ top }: { top: GameResult[] }) {
  return (
    <ol aria-label="Top three players" className="grid grid-cols-3 items-end gap-2 sm:gap-4">
      {PLACES.map(({ rank, height, order }) => {
        const player = top[rank - 1];
        if (!player) return <li key={rank} className={order} />;
        return (
          <motion.li
            key={rank}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: rank * 0.1, duration: 0.35, ease: 'easeOut' }}
            className={cn('flex min-w-0 flex-col items-center text-center', order)}
          >
            {rank === 1 && <Crown aria-hidden className="mb-1 size-6 text-gold" />}
            <Avatar name={player.Name ?? 'Player'} src={player.PhotoURL} className={rank === 1 ? 'size-16 sm:size-20' : 'size-12 sm:size-14'} />
            <p className="mt-2 w-full truncate text-sm font-semibold">{player.Name ?? 'Player'}</p>
            <p className="text-xs font-bold text-gold tabular-nums sm:text-sm">{formatRupees(player.Amount)}</p>
            <div
              className={cn(
                'mt-3 flex w-full items-start justify-center rounded-t-2xl pt-3 text-xl font-bold',
                height,
                rank === 1 ? 'bg-gradient-primary text-primary-foreground shadow-primary' : 'bg-primary-soft text-primary-soft-foreground'
              )}
            >
              {rank}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
