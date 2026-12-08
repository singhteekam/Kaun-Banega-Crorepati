import { formatPrize } from '@/lib/stats';
import type { Mode, UnlockType } from '@/lib/types';

export const UNLOCK_LABELS: Record<UnlockType, string> = {
  free: 'Open to everyone',
  gamesPlayed: 'After a number of games',
  coins: 'Costs coins',
  bestPrize: 'After winning a prize',
};

/** "Open", "After 10 games", "500 coins", "Win ₹10,000 once". */
export function describeUnlock(type: UnlockType, value: number): string {
  switch (type) {
    case 'free':
      return 'Open';
    case 'gamesPlayed':
      return `After ${value} ${value === 1 ? 'game' : 'games'}`;
    case 'coins':
      return `${value.toLocaleString('en-IN')} coins`;
    case 'bestPrize':
      return `Win ${formatPrize(value)} once`;
  }
}

/** Three ready-made modes an admin can add in one click, then edit. */
export const STARTER_MODES: Omit<Mode, 'id'>[] = [
  {
    name: 'Classic',
    description: 'All 16 questions with every lifeline: the full road to ₹50 crore.',
    difficulty: 'Mixed',
    questionsPerLevel: 16,
    secondsPerQuestion: 45,
    unlockType: 'free',
    unlockValue: 0,
    levels: [
      { name: 'Warm-up', unlockType: 'free', unlockValue: 0 },
      { name: 'Hot seat', unlockType: 'gamesPlayed', unlockValue: 3 },
      { name: 'Crorepati', unlockType: 'bestPrize', unlockValue: 320_000 },
    ],
    order: 1,
    active: true,
  },
  {
    name: 'Quick Fire',
    description: 'Ten easy questions against a short clock. Perfect for a coffee break.',
    difficulty: 'Easy',
    questionsPerLevel: 10,
    secondsPerQuestion: 15,
    unlockType: 'gamesPlayed',
    unlockValue: 5,
    levels: [
      { name: 'Sprint', unlockType: 'free', unlockValue: 0 },
      { name: 'Blitz', unlockType: 'coins', unlockValue: 200 },
    ],
    order: 2,
    active: true,
  },
  {
    name: 'Expert',
    description: 'Only hard questions and no time to second-guess yourself.',
    difficulty: 'Hard',
    questionsPerLevel: 12,
    secondsPerQuestion: 30,
    unlockType: 'coins',
    unlockValue: 1000,
    levels: [{ name: 'Mastermind', unlockType: 'free', unlockValue: 0 }],
    order: 3,
    active: true,
  },
];
