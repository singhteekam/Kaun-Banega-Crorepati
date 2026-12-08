import { useReducedMotion } from 'motion/react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AXIS_PROPS, ChartCard, TOOLTIP_PROPS } from '@/features/admin/components/ChartCard';
import { formatCoins, type DayPoint, type PlayerSummary } from '@/lib/admin-stats';
import { cn } from '@/lib/utils';

const ANIMATION_MS = 900;

function LegendDot({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2 text-sm text-muted-foreground">
      <span aria-hidden className={cn('size-2.5 rounded-full', className)} />
      {label}
    </span>
  );
}

const rangeText = (days: number) => `the last ${days} days`;

/** Games played and distinct players per day. */
export function ActivityChart({ points, days }: { points: DayPoint[]; days: number }) {
  const animate = !useReducedMotion();
  const empty = points.every((p) => p.games === 0);
  return (
    <ChartCard
      title="Activity over time"
      description={`Games played and active players per day, ${rangeText(days)}.`}
      empty={empty ? `No games were played in ${rangeText(days)}. Share a quiz or send a notification to bring players back.` : undefined}
      className="lg:col-span-2"
    >
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="games-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={16} />
            <YAxis allowDecimals={false} {...AXIS_PROPS} />
            <Tooltip {...TOOLTIP_PROPS} />
            <Area type="monotone" name="Games played" dataKey="games" stroke="var(--primary)" strokeWidth={2.5} fill="url(#games-fill)" isAnimationActive={animate} animationDuration={ANIMATION_MS} />
            <Area type="monotone" name="Active players" dataKey="players" stroke="var(--success)" strokeWidth={2} fill="none" isAnimationActive={animate} animationDuration={ANIMATION_MS} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        <LegendDot className="bg-primary" label="Games played" />
        <LegendDot className="bg-success" label="Active players" />
      </div>
    </ChartCard>
  );
}

/** Coins given for games vs coins taken by approved redemptions, per day. */
export function CoinsChart({ points, days }: { points: DayPoint[]; days: number }) {
  const animate = !useReducedMotion();
  const empty = points.every((p) => p.coinsEarned === 0 && p.coinsRedeemed === 0);
  return (
    <ChartCard
      title="Coins earned and redeemed"
      description={`Coins players earned from games and coins paid out, ${rangeText(days)}.`}
      empty={empty ? `No coins moved in ${rangeText(days)}. Coins are earned automatically when signed-in players finish a game.` : undefined}
      className="lg:col-span-2"
    >
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={2}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="label" {...AXIS_PROPS} minTickGap={16} />
            <YAxis allowDecimals={false} {...AXIS_PROPS} tickFormatter={formatCoins} />
            <Tooltip {...TOOLTIP_PROPS} formatter={(value) => formatCoins(Number(value))} />
            <Bar name="Earned" dataKey="coinsEarned" fill="var(--gold)" radius={[6, 6, 0, 0]} maxBarSize={22} isAnimationActive={animate} animationDuration={ANIMATION_MS} />
            <Bar name="Redeemed" dataKey="coinsRedeemed" fill="var(--primary)" radius={[6, 6, 0, 0]} maxBarSize={22} isAnimationActive={animate} animationDuration={ANIMATION_MS} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap gap-4">
        <LegendDot className="bg-gold" label="Earned" />
        <LegendDot className="bg-primary" label="Redeemed" />
      </div>
    </ChartCard>
  );
}

/** Players split into active this week, inactive and banned. */
export function PlayersChart({ summary }: { summary: PlayerSummary }) {
  const animate = !useReducedMotion();
  const slices = [
    { name: 'Active this week', value: summary.activeThisWeek, fill: 'var(--success)', dot: 'bg-success' },
    { name: 'Inactive', value: summary.inactive, fill: 'var(--input)', dot: 'bg-input' },
    { name: 'Banned', value: summary.banned, fill: 'var(--danger)', dot: 'bg-danger' },
  ];
  return (
    <ChartCard
      title="Players"
      description="Who signed in during the last 7 days."
      empty={summary.total === 0 ? 'No players yet. They appear after their first Google sign-in.' : undefined}
    >
      <div className="relative h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip {...TOOLTIP_PROPS} />
            <Pie data={slices} dataKey="value" nameKey="name" innerRadius="64%" outerRadius="90%" paddingAngle={2} stroke="var(--card)" strokeWidth={2} isAnimationActive={animate} animationDuration={ANIMATION_MS} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold tracking-tight tabular-nums">{summary.total.toLocaleString('en-IN')}</span>
          <span className="text-xs text-muted-foreground">players</span>
        </div>
      </div>
      <ul className="mt-3 flex flex-col gap-1.5">
        {slices.map((s) => (
          <li key={s.name} className="flex items-center justify-between gap-3">
            <LegendDot className={s.dot} label={s.name} />
            <span className="text-sm font-semibold tabular-nums">{s.value.toLocaleString('en-IN')}</span>
          </li>
        ))}
      </ul>
    </ChartCard>
  );
}
