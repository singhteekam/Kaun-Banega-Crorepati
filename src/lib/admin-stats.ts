import { categoryLabel } from '@/lib/categories';
import { formatRupees, localDate } from '@/lib/stats';
import type { AdminActivity, Category, Feedback, GameResult, Redemption, UserProfile } from '@/lib/types';

// Pure helpers behind the admin dashboard and activity log.

const DAY_MS = 86_400_000;

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const daysBefore = (d: Date, days: number) => new Date(startOfDay(d).getTime() - days * DAY_MS);

export interface DayPoint {
  /** "2026-12-08" */
  day: string;
  /** "8 Dec" */
  label: string;
  games: number;
  players: number;
  coinsEarned: number;
  coinsRedeemed: number;
}

/** One point per day for the last `days` days (oldest first, today last). */
export function dailySeries(results: GameResult[], redemptions: Redemption[], days: number, now: Date): DayPoint[] {
  const points = new Map<string, DayPoint & { emails: Set<string> }>();
  for (let i = days - 1; i >= 0; i--) {
    const date = daysBefore(now, i);
    const day = localDate(date);
    const label = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    points.set(day, { day, label, games: 0, players: 0, coinsEarned: 0, coinsRedeemed: 0, emails: new Set() });
  }
  for (const r of results) {
    const point = r.Created && points.get(localDate(r.Created));
    if (!point) continue;
    point.games += 1;
    point.coinsEarned += r.Coins ?? 0;
    point.emails.add(r.Email ?? r.Name ?? r.id);
  }
  for (const r of redemptions) {
    const point = r.status === 'approved' && r.reviewedAt && points.get(localDate(r.reviewedAt));
    if (point) point.coinsRedeemed += r.coins;
  }
  return [...points.values()].map(({ emails, ...point }) => ({ ...point, players: emails.size }));
}

export interface PlayerSummary {
  total: number;
  activeThisWeek: number;
  inactive: number;
  banned: number;
  coinsEarned: number;
  coinsRedeemed: number;
  coinsHeld: number;
}

export function summarizePlayers(users: UserProfile[], now: Date): PlayerSummary {
  const weekAgo = now.getTime() - 7 * DAY_MS;
  const summary: PlayerSummary = { total: users.length, activeThisWeek: 0, inactive: 0, banned: 0, coinsEarned: 0, coinsRedeemed: 0, coinsHeld: 0 };
  for (const u of users) {
    if (u.Banned) summary.banned += 1;
    else if ((u['SignIn time']?.getTime() ?? 0) >= weekAgo) summary.activeThisWeek += 1;
    else summary.inactive += 1;
    summary.coinsEarned += u.CoinsEarned;
    summary.coinsRedeemed += u.CoinsRedeemed;
    summary.coinsHeld += u.Coins;
  }
  return summary;
}

export interface ActivityItem {
  id: string;
  at: Date;
  kind: 'player' | 'admin';
  actor: string;
  action: string;
  detail: string;
}

export interface ActivitySources {
  admin: AdminActivity[];
  results: GameResult[];
  feedback: Feedback[];
  redemptions: Redemption[];
  users: UserProfile[];
  categories: Category[];
}

/** Admin changes and player actions (games, sign-ins, feedback, redemption requests) in one feed, newest first. */
export function buildActivityFeed(sources: ActivitySources, max = 300): ActivityItem[] {
  const items: ActivityItem[] = [];
  const player = (id: string, at: Date | undefined, actor: string, action: string, detail: string) => {
    if (at && !Number.isNaN(at.getTime())) items.push({ id, at, kind: 'player', actor, action, detail });
  };

  for (const a of sources.admin) {
    if (a.createdAt) items.push({ id: `admin-${a.id}`, at: a.createdAt, kind: 'admin', actor: a.actor, action: a.action, detail: a.detail });
  }
  for (const r of sources.results) {
    const coins = r.Coins ? ` · +${r.Coins} coins` : '';
    player(`game-${r.id}`, r.Created, r.Name ?? r.Email ?? 'Player', 'Finished a game', `${categoryLabel(r.Category, sources.categories)} · won ${formatRupees(r.Amount)}${coins}`);
  }
  for (const u of sources.users) player(`signin-${u.id}`, u['SignIn time'], u.Name ?? u.Email, 'Signed in', u.Email);
  for (const f of sources.feedback) {
    const text = f.Feedback.length > 90 ? `${f.Feedback.slice(0, 90)}…` : f.Feedback;
    player(`feedback-${f.id}`, f.Created ? new Date(f.Created) : undefined, f.Name ?? 'Guest user', 'Sent feedback', text);
  }
  for (const r of sources.redemptions) {
    player(`redeem-${r.id}`, r.createdAt, r.name ?? r.email, 'Asked to redeem coins', `${r.coins.toLocaleString('en-IN')} coins for ${r.reward}`);
  }

  return items.sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, max);
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "just now", "5 minutes ago", "yesterday", then a date. */
export function timeAgo(date: Date, now: Date): string {
  const seconds = Math.round((date.getTime() - now.getTime()) / 1000);
  if (Math.abs(seconds) < 45) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return relative.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, 'hour');
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return relative.format(days, 'day');
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const formatCoins = (n: number) => Math.round(n).toLocaleString('en-IN');
