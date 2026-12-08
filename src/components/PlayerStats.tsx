import { Award, Crown, Flame, Gamepad2, Lock, Medal, Star, Target, Trophy, Wallet, type LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { achievements, formatRupees, type AchievementId, type PlayerStats as Stats } from '@/lib/stats';
import { cn } from '@/lib/utils';

const ACHIEVEMENT_ICONS: Record<AchievementId, LucideIcon> = {
  'first-game': Star,
  'first-stage': Medal,
  'second-stage': Award,
  crorepati: Crown,
  'streak-3': Flame,
  explorer: Target,
};

const plain = (n: number) => Math.round(n).toString();

/** Four headline numbers for a signed-in player. */
export function PlayerStats({ stats, loading }: { stats?: Stats; loading: boolean }) {
  if (loading || !stats) {
    return (
      <div role="status" aria-label="Loading your stats" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[78px] rounded-2xl" />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard icon={<Flame aria-hidden />} tone="warning" label="Day streak" value={<AnimatedNumber value={stats.streak} format={plain} />} />
      <StatCard icon={<Trophy aria-hidden />} tone="gold" label="Best win" value={<AnimatedNumber value={stats.bestAmount} format={formatRupees} />} />
      <StatCard icon={<Gamepad2 aria-hidden />} label="Games played" value={<AnimatedNumber value={stats.gamesPlayed} format={plain} />} />
      <StatCard icon={<Wallet aria-hidden />} tone="success" label="Total winning" value={<AnimatedNumber value={stats.totalWinnings} format={formatRupees} />} />
    </div>
  );
}

/** Badge grid: unlocked ones in colour, locked ones dimmed with a lock. */
export function Achievements({ stats }: { stats: Stats }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {achievements(stats).map((a, i) => {
        const Icon = a.unlocked ? ACHIEVEMENT_ICONS[a.id] : Lock;
        return (
          <motion.li
            key={a.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.25 }}
            className={cn(
              'flex flex-col gap-2 rounded-2xl border p-4',
              a.unlocked ? 'border-gold/30 bg-gold-soft/60' : 'border-border bg-card'
            )}
          >
            <span
              className={cn(
                'flex size-10 items-center justify-center rounded-xl',
                a.unlocked ? 'bg-gold text-gold-foreground' : 'bg-muted text-muted-foreground'
              )}
            >
              <Icon aria-hidden className="size-5" />
            </span>
            <span className="font-semibold">{a.title}</span>
            <span className="text-sm text-muted-foreground">{a.description}</span>
            <span className="sr-only">{a.unlocked ? 'Unlocked' : 'Locked'}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}
