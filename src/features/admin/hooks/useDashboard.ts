import { useAsync } from '@/hooks/useAsync';
import { countResults, listRedemptions, listResultsSince, listUsers } from '@/lib/admin-api';
import { daysBefore } from '@/lib/admin-stats';
import type { GameResult, Redemption, UserProfile } from '@/lib/types';

/** The longest range the dashboard charts offer. */
export const MAX_RANGE_DAYS = 30;

export interface DashboardData {
  users: UserProfile[];
  gamesPlayed: number;
  results: GameResult[];
  redemptions: Redemption[];
}

async function loadDashboard(): Promise<DashboardData> {
  const since = daysBefore(new Date(), MAX_RANGE_DAYS - 1);
  const [users, gamesPlayed, results, redemptions] = await Promise.all([listUsers(), countResults(), listResultsSince(since), listRedemptions()]);
  return { users, gamesPlayed, results, redemptions };
}

export const useDashboard = () => useAsync(loadDashboard, [], { errorTitle: 'Could not load the dashboard' });
