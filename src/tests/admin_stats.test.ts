import { describe, expect, it } from 'vitest';
import { buildActivityFeed, dailySeries, summarizePlayers } from '@/lib/admin-stats';
import { toLegalBlocks } from '@/lib/legal';
import type { GameResult, Redemption, UserProfile } from '@/lib/types';

const now = new Date(2026, 11, 8, 15, 0);
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000);

const game = (id: string, email: string, created: Date, coins = 0): GameResult => ({
  id,
  Name: email.split('@')[0],
  Email: email,
  Amount: 10_000,
  Category: 'KBC',
  Date: '',
  Time: '',
  Created: created,
  Coins: coins,
});

const user = (email: string, overrides: Partial<UserProfile> = {}): UserProfile => ({
  id: email,
  Name: email.split('@')[0],
  Email: email,
  Role: 'user',
  Coins: 0,
  CoinsEarned: 0,
  CoinsRedeemed: 0,
  Banned: false,
  ...overrides,
});

describe('admin dashboard stats', () => {
  it('buckets games, distinct players and coins per day', () => {
    const results = [game('a', 'priya@x.in', hoursAgo(1), 40), game('b', 'priya@x.in', hoursAgo(2), 30), game('c', 'arjun@x.in', hoursAgo(26), 50)];
    const redemptions: Redemption[] = [
      { id: 'r', email: 'priya@x.in', name: 'Priya', coins: 500, reward: 'Voucher', status: 'approved', reviewedAt: hoursAgo(3) },
    ];
    const points = dailySeries(results, redemptions, 7, now);
    expect(points).toHaveLength(7);
    expect(points[6]).toMatchObject({ games: 2, players: 1, coinsEarned: 70, coinsRedeemed: 500 });
    expect(points[5]).toMatchObject({ games: 1, players: 1, coinsEarned: 50 });
  });

  it('splits players into active, inactive and banned and totals their coins', () => {
    const summary = summarizePlayers(
      [
        user('a@x.in', { 'SignIn time': hoursAgo(5), CoinsEarned: 300, Coins: 100, CoinsRedeemed: 200 }),
        user('b@x.in', { 'SignIn time': hoursAgo(24 * 30) }),
        user('c@x.in', { Banned: true, 'SignIn time': hoursAgo(1) }),
      ],
      now
    );
    expect(summary).toMatchObject({ total: 3, activeThisWeek: 1, inactive: 1, banned: 1, coinsEarned: 300, coinsHeld: 100, coinsRedeemed: 200 });
  });

  it('merges admin and player actions newest first', () => {
    const feed = buildActivityFeed({
      admin: [{ id: '1', actor: 'admin@x.in', action: 'Question added', detail: 'Science', createdAt: hoursAgo(1) }],
      results: [game('g', 'priya@x.in', hoursAgo(2))],
      feedback: [],
      redemptions: [],
      users: [user('arjun@x.in', { 'SignIn time': hoursAgo(3) })],
      categories: [],
    });
    expect(feed.map((i) => [i.kind, i.action])).toEqual([
      ['admin', 'Question added'],
      ['player', 'Finished a game'],
      ['player', 'Signed in'],
    ]);
  });
});

describe('legal content', () => {
  it('turns "## " lines into headings and joins paragraph lines', () => {
    expect(toLegalBlocks('Intro line one\nline two\n\n## Coins\nNo cash value.')).toEqual([
      { kind: 'paragraph', text: 'Intro line one line two' },
      { kind: 'heading', text: 'Coins' },
      { kind: 'paragraph', text: 'No cash value.' },
    ]);
  });
});
