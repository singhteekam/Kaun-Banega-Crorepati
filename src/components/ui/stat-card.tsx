import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/** A small metric tile: icon, label and a big value. */
export function StatCard({ icon, label, value, tone = 'primary' }: { icon: ReactNode; label: string; value: ReactNode; tone?: 'primary' | 'gold' | 'success' | 'warning' }) {
  const tones = {
    primary: 'bg-primary-soft text-primary-soft-foreground',
    gold: 'bg-gold-soft text-gold',
    success: 'bg-success-soft text-success',
    warning: 'bg-warning-soft text-warning',
  } as const;
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5', tones[tone])}>{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-muted-foreground uppercase">{label}</p>
        <p className="truncate text-lg font-bold tracking-tight">{value}</p>
      </div>
    </Card>
  );
}
