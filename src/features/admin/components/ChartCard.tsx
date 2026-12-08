import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

/** A titled card holding one dashboard chart, or a short message when there is nothing to plot. */
export function ChartCard({ title, description, empty, className, children }: {
  title: string;
  description: string;
  /** Shown instead of the chart when set, e.g. "No games in the last 7 days". */
  empty?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={cn('flex min-w-0 flex-col', className)}>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {empty ? (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-muted/30 px-6 text-center text-sm text-muted-foreground">
            {empty}
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
}

/** Shared Recharts tooltip look, built from the design tokens so it follows light and dark mode. */
export const TOOLTIP_PROPS = {
  contentStyle: {
    background: 'var(--card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    boxShadow: 'var(--shadow-lift)',
    color: 'var(--foreground)',
  },
  labelStyle: { color: 'var(--foreground)', fontWeight: 600 },
  itemStyle: { color: 'var(--foreground)' },
  cursor: { fill: 'var(--muted)', opacity: 0.6 },
} as const;

export const AXIS_PROPS = {
  stroke: 'var(--muted-foreground)',
  tick: { fill: 'var(--muted-foreground)', fontSize: 12 },
  tickLine: false,
  axisLine: false,
} as const;
