import { CalendarCheck, CircleCheck, Play } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { dailyChallengeCategory } from '@/lib/categories';
import type { Category } from '@/lib/types';

/** Everyone gets the same category each day; finishing it keeps the streak going. */
export function DailyChallenge({
  categories,
  playedToday,
  pending,
  onPlay,
}: {
  categories: Category[];
  playedToday: string[];
  pending: boolean;
  onPlay: (category: Category) => void;
}) {
  const today = dailyChallengeCategory(categories, new Date());
  if (!today) return null;
  const done = playedToday.includes(today.id);
  return (
    <Card className="relative flex h-full flex-col overflow-hidden p-6">
      <div aria-hidden className="absolute -top-10 -right-10 size-40 rounded-full bg-gold/15 blur-2xl" />
      <div className="relative flex items-center justify-between gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-gold-soft text-gold">
          <CalendarCheck aria-hidden className="size-5" />
        </span>
        {done ? (
          <Badge tone="success">
            <CircleCheck aria-hidden />
            Completed
          </Badge>
        ) : (
          <Badge tone="gold">Today only</Badge>
        )}
      </div>
      <p className="relative mt-5 text-sm font-medium text-muted-foreground">Daily challenge</p>
      <h3 className="relative mt-1 text-xl font-bold tracking-tight">{today.name}</h3>
      <p className="relative mt-2 flex-1 text-sm text-muted-foreground">
        {done ? 'Nice work! A new challenge unlocks at midnight. Play again to beat your score.' : today.description || 'A fresh category every day. Play it to keep your streak alive.'}
      </p>
      <Button className="relative mt-5 self-start" variant={done ? 'outline' : 'primary'} loading={pending} onClick={() => onPlay(today)}>
        {!pending && <Play aria-hidden />}
        {done ? 'Play again' : 'Take the challenge'}
      </Button>
    </Card>
  );
}
