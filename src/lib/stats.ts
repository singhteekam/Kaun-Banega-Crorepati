import type { GameResult } from '@/lib/types';

const pad2 = (n: number) => n.toString().padStart(2, '0');

/** Local calendar date as "yyyy-mm-dd" (the format of KBCResults.Date). */
export const localDate = (d: Date) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
export const localTime = (d: Date) => `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;

/** ₹ amount with Indian digit grouping: 1250000 -> "₹ 12,50,000". */
export const formatRupees = (amount: number) => `₹ ${Math.round(amount).toLocaleString('en-IN')}`;

/** Short ladder label: 10000000 -> "₹ 1 Crore". */
export function formatPrize(amount: number): string {
  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    return `₹ ${crore} ${crore === 1 ? 'Crore' : 'Crores'}`;
  }
  if (amount >= 100_000) return `₹ ${amount / 100_000} Lakh`;
  return formatRupees(amount);
}

const dayNumber = (isoDate: string) => {
  const [y, m, d] = isoDate.split('-').map(Number);
  return Math.floor(Date.UTC(y, (m || 1) - 1, d || 1) / 86_400_000);
};

/** Consecutive days with at least one game, ending today (or yesterday, so a streak survives until midnight). */
export function currentStreak(dates: string[], today: Date): number {
  const days = new Set(dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).map(dayNumber));
  let day = dayNumber(localDate(today));
  if (!days.has(day)) day -= 1;
  let streak = 0;
  while (days.has(day)) {
    streak += 1;
    day -= 1;
  }
  return streak;
}

export interface PlayerStats {
  gamesPlayed: number;
  totalWinnings: number;
  bestAmount: number;
  streak: number;
  categoriesPlayed: number;
  playedToday: string[];
}

export function computeStats(results: GameResult[], today: Date): PlayerStats {
  const todayKey = localDate(today);
  return {
    gamesPlayed: results.length,
    totalWinnings: results.reduce((sum, r) => sum + r.Amount, 0),
    bestAmount: results.reduce((best, r) => Math.max(best, r.Amount), 0),
    streak: currentStreak(results.map((r) => r.Date), today),
    categoriesPlayed: new Set(results.map((r) => r.Category)).size,
    playedToday: results.filter((r) => r.Date === todayKey).map((r) => r.Category),
  };
}

export type AchievementId = 'first-game' | 'first-stage' | 'second-stage' | 'crorepati' | 'streak-3' | 'explorer';

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  unlocked: boolean;
}

export function achievements(stats: PlayerStats): Achievement[] {
  return [
    { id: 'first-game', title: 'First steps', description: 'Finish your first game.', unlocked: stats.gamesPlayed >= 1 },
    { id: 'first-stage', title: '₹10,000 club', description: 'Clear the first safe stage.', unlocked: stats.bestAmount >= 10_000 },
    { id: 'second-stage', title: 'Big league', description: 'Win ₹3,20,000 in one game.', unlocked: stats.bestAmount >= 320_000 },
    { id: 'crorepati', title: 'Crorepati', description: 'Win ₹1 crore or more.', unlocked: stats.bestAmount >= 10_000_000 },
    { id: 'streak-3', title: 'On fire', description: 'Play 3 days in a row.', unlocked: stats.streak >= 3 },
    { id: 'explorer', title: 'Explorer', description: 'Play 3 different categories.', unlocked: stats.categoriesPlayed >= 3 },
  ];
}

/** Best score per player (by e-mail, falling back to name), highest first. */
export function leaderboard(results: GameResult[]): GameResult[] {
  const best = new Map<string, GameResult>();
  for (const r of results) {
    const key = r.Email ?? r.Name ?? r.id;
    const current = best.get(key);
    if (!current || r.Amount > current.Amount) best.set(key, r);
  }
  return [...best.values()].sort((a, b) => b.Amount - a.Amount);
}
