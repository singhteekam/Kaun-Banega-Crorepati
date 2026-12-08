import { useState } from 'react';
import { Check, Gift, X } from 'lucide-react';
import { AdminTable } from '@/components/admin/AdminTable';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/field';
import { Section } from '@/components/ui/page-header';
import { RewardSettingsCard } from '@/features/admin/components/RewardSettingsCard';
import { useAdminResource } from '@/hooks/useAdminResource';
import { listRedemptions, reviewRedemption } from '@/lib/admin-api';
import { formatCoins } from '@/lib/admin-stats';
import { REDEMPTION_STATUSES, type Redemption, type RedemptionStatus } from '@/lib/types';

const STATUS_BADGES: Record<RedemptionStatus, { tone: 'warning' | 'success' | 'danger'; label: string }> = {
  pending: { tone: 'warning', label: 'Pending' },
  approved: { tone: 'success', label: 'Approved' },
  rejected: { tone: 'danger', label: 'Rejected' },
};

function Redemptions() {
  const redemptions = useAdminResource(listRedemptions, [], 'Could not load redemption requests');
  const [status, setStatus] = useState<RedemptionStatus | 'all'>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const items = redemptions.data?.filter((r) => status === 'all' || r.status === status);

  const review = async (r: Redemption, decision: 'approved' | 'rejected') => {
    if (busyId) return;
    setBusyId(r.id);
    const who = r.name ?? r.email;
    await redemptions.mutate(
      () => reviewRedemption(r, decision),
      decision === 'approved' ? `Redemption approved for ${who}` : `Redemption rejected for ${who}`,
      decision === 'approved' ? 'Could not approve the redemption' : 'Could not reject the redemption',
      `${r.email} · ${formatCoins(r.coins)} coins for ${r.reward}`
    );
    setBusyId(null);
  };

  return (
    <AdminTable
      noun="requests"
      items={items}
      loading={redemptions.loading}
      error={redemptions.error}
      onRetry={redemptions.reload}
      getKey={(r) => r.id}
      getSearchText={(r) => `${r.name ?? ''} ${r.email} ${r.reward}`}
      toolbar={
        <SelectField
          label="Status"
          className="sm:w-44 [&>label]:sr-only"
          value={status}
          onChange={(e) => setStatus(e.target.value as RedemptionStatus | 'all')}
          options={[...REDEMPTION_STATUSES.map((s) => ({ value: s, label: STATUS_BADGES[s].label })), { value: 'all', label: 'All requests' }]}
        />
      }
      empty={{
        icon: <Gift aria-hidden />,
        title: status === 'pending' ? 'No requests waiting' : 'No requests here',
        description:
          status === 'pending'
            ? 'You’re all caught up. When a player with enough coins asks for a payout, it appears here for you to approve.'
            : 'Switch the status filter to see other requests.',
      }}
      columns={[
        {
          header: 'Player',
          cell: (r) => (
            <span className="block min-w-0">
              <span className="block font-medium">{r.name ?? 'Player'}</span>
              <span className="block truncate text-muted-foreground">{r.email}</span>
            </span>
          ),
        },
        { header: 'Reward', cell: (r) => r.reward },
        { header: 'Coins', cell: (r) => <span className="font-semibold tabular-nums">{formatCoins(r.coins)}</span>, className: 'text-right' },
        { header: 'Requested', cell: (r) => r.createdAt?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) ?? '—', className: 'whitespace-nowrap text-muted-foreground' },
        { header: 'Status', cell: (r) => <Badge tone={STATUS_BADGES[r.status].tone}>{STATUS_BADGES[r.status].label}</Badge> },
      ]}
      rowActions={(r) =>
        r.status === 'pending' ? (
          <>
            <Button variant="ghost" size="sm" disabled={busyId != null} onClick={() => void review(r, 'rejected')} className="text-danger hover:bg-danger-soft">
              <X aria-hidden />
              Reject
            </Button>
            <Button variant="secondary" size="sm" loading={busyId === r.id} disabled={busyId != null && busyId !== r.id} onClick={() => void review(r, 'approved')}>
              {busyId !== r.id && <Check aria-hidden />}
              Approve
            </Button>
          </>
        ) : (
          <span className="px-2 text-sm text-muted-foreground">{r.reviewedBy ? `by ${r.reviewedBy}` : 'Reviewed'}</span>
        )
      }
    />
  );
}

export default function RewardsPage() {
  return (
    <div>
      <RewardSettingsCard />
      <Section title="Redemption requests" description="Approving takes the coins from the player’s balance. Rejecting leaves their balance as it is.">
        <Redemptions />
      </Section>
    </div>
  );
}
