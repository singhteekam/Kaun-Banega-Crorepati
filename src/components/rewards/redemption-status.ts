import type { RedemptionStatus } from '@/lib/types';

/** Badge tone and label of a payout request, shared by the player's wallet and the admin Rewards page. */
export const REDEMPTION_BADGES: Record<RedemptionStatus, { tone: 'warning' | 'success' | 'danger'; label: string }> = {
  pending: { tone: 'warning', label: 'Pending' },
  approved: { tone: 'success', label: 'Approved' },
  rejected: { tone: 'danger', label: 'Rejected' },
};
