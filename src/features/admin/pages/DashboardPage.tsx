import { useState } from 'react';
import { ArrowRight, Coins, Gamepad2, Gift, HandCoins, Users } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Section } from '@/components/ui/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { ErrorState } from '@/components/ui/state';
import { ActivityChart, CoinsChart, PlayersChart } from '@/features/admin/components/DashboardCharts';
import { useDashboard } from '@/features/admin/hooks/useDashboard';
import { adminHref } from '@/features/admin/sections';
import { dailySeries, formatCoins, summarizePlayers } from '@/lib/admin-stats';
import { cn } from '@/lib/utils';

const RANGES = [7, 14, 30] as const;
type Range = (typeof RANGES)[number];

function RangeSwitch({ value, onChange }: { value: Range; onChange: (range: Range) => void }) {
  return (
    <div role="group" aria-label="Chart range" className="flex rounded-xl border border-border bg-card p-1 shadow-soft">
      {RANGES.map((range) => (
        <button
          key={range}
          type="button"
          aria-pressed={range === value}
          onClick={() => onChange(range)}
          className={cn(
            'min-h-9 cursor-pointer rounded-lg px-3 text-sm font-medium transition-colors duration-200',
            range === value ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
          )}
        >
          {range} days
        </button>
      ))}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div role="status" aria-label="Loading the dashboard" className="flex flex-col gap-6">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-4">
        {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[4.75rem] rounded-2xl" />)}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}

const count = (n: number) => <AnimatedNumber value={n} format={formatCoins} />;

export default function DashboardPage() {
  const dashboard = useDashboard();
  const [range, setRange] = useState<Range>(14);

  if (dashboard.loading && !dashboard.data) return <DashboardSkeleton />;
  if (dashboard.error || !dashboard.data) {
    return <ErrorState title="The dashboard didn’t load" message={dashboard.error ?? 'Please try again.'} onRetry={dashboard.reload} />;
  }

  const { users, gamesPlayed, results, redemptions } = dashboard.data;
  const now = new Date();
  const summary = summarizePlayers(users, now);
  const points = dailySeries(results, redemptions, range, now);
  const pending = redemptions.filter((r) => r.status === 'pending');
  const pendingCoins = pending.reduce((sum, r) => sum + r.coins, 0);

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-4">
        <StatCard icon={<Users aria-hidden />} label="Players" value={count(summary.total)} />
        <StatCard icon={<Gamepad2 aria-hidden />} label="Quizzes played" value={count(gamesPlayed)} tone="success" />
        <StatCard icon={<Coins aria-hidden />} label="Coins earned" value={count(summary.coinsEarned)} tone="gold" />
        <StatCard icon={<HandCoins aria-hidden />} label="Coins redeemed" value={count(summary.coinsRedeemed)} tone="warning" />
      </div>

      <Section title="Trends" description="Charts update every time you open the dashboard." action={<RangeSwitch value={range} onChange={setRange} />}>
        <div className="grid gap-4 lg:grid-cols-3">
          <ActivityChart points={points} days={range} />
          <PlayersChart summary={summary} />
          <CoinsChart points={points} days={range} />
          <Card className="flex flex-col justify-between gap-4 bg-gradient-hero p-6">
            <div className="flex flex-col gap-2">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground [&_svg]:size-5">
                <Gift aria-hidden />
              </span>
              <h3 className="mt-2 text-base font-semibold">Redemption requests</h3>
              <p className="text-sm text-muted-foreground">
                {pending.length === 0
                  ? 'Nothing waiting. New requests show up here as soon as players send them.'
                  : `${pending.length} ${pending.length === 1 ? 'request is' : 'requests are'} waiting, worth ${formatCoins(pendingCoins)} coins.`}
              </p>
            </div>
            <ButtonLink to={adminHref('rewards')} variant={pending.length > 0 ? 'primary' : 'outline'}>
              {pending.length > 0 ? 'Review requests' : 'Open rewards'}
              <ArrowRight aria-hidden />
            </ButtonLink>
          </Card>
        </div>
      </Section>
    </div>
  );
}
