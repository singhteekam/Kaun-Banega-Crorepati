import { useState } from 'react';
import type { User } from 'firebase/auth';
import { motion } from 'motion/react';
import { Coins, Gift, Hourglass, PiggyBank, TrendingUp } from 'lucide-react';
import { RedeemDialog } from '@/components/rewards/RedeemDialog';
import { REDEMPTION_BADGES } from '@/components/rewards/redemption-status';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatCard } from '@/components/ui/stat-card';
import { ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { fetchMyWallet, requestRedemption } from '@/lib/api';
import { formatCoins } from '@/lib/admin-stats';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

/** The player's coins, progress to the redeem threshold, the payout request button and past requests. */
export function CoinWallet({ user }: { user: User }) {
  const email = user.email ?? '';
  const wallet = useAsync(() => fetchMyWallet(email), [email], { errorTitle: 'Could not load your coins', enabled: email !== '' });
  const [redeeming, setRedeeming] = useState(false);

  if (wallet.error) return <ErrorState title="Your coins didn’t load" message={wallet.error} onRetry={wallet.reload} />;
  if (!wallet.data) {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading your coins">
        <div className="grid gap-3 sm:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-[4.75rem] rounded-2xl" />)}</div>
        <Skeleton className="h-36 rounded-2xl" />
      </div>
    );
  }

  const { coins, earned, redeemed, settings, redemptions } = wallet.data;
  const threshold = settings.redeemThreshold;
  const pending = redemptions.find((r) => r.status === 'pending');
  const progress = Math.min(100, Math.round((coins / Math.max(threshold, 1)) * 100));
  const canRedeem = coins >= threshold && !pending;

  const request = async (values: { coins: number; reward: string }) => {
    try {
      await requestRedemption(user, values.coins, values.reward);
      showSnackbar('Payout requested', `${formatCoins(values.coins)} coins as ${values.reward}. We’ll let you know once an admin reviews it.`, { variant: 'success' });
      wallet.reload();
      return true;
    } catch (e) {
      showErrorToast('Could not send your request', describeError(e), () => void request(values));
      return false;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={<Coins aria-hidden />} label="Balance" value={`${formatCoins(coins)} coins`} tone="gold" />
        <StatCard icon={<TrendingUp aria-hidden />} label="Earned so far" value={formatCoins(earned)} tone="success" />
        <StatCard icon={<PiggyBank aria-hidden />} label="Redeemed" value={formatCoins(redeemed)} />
      </div>

      <Card className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">
            {pending
              ? 'Your payout request is waiting for review'
              : coins >= threshold
                ? 'You can request a payout'
                : `${formatCoins(threshold - coins)} more coins to your first payout`}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Every finished game earns {settings.coinsPerGame} coins, plus {settings.coinsPerCorrectAnswer} for each correct answer. Payouts start at {formatCoins(threshold)} coins.
          </p>
          <div
            className="mt-3 h-2.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Progress to the redeem threshold"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <motion.div className="h-full rounded-full bg-gradient-primary" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
          </div>
        </div>
        <Button disabled={!canRedeem} onClick={() => setRedeeming(true)} className="w-full sm:w-auto">
          {pending ? <Hourglass aria-hidden /> : <Gift aria-hidden />}
          {pending ? 'Request pending' : 'Request payout'}
        </Button>
      </Card>

      {redemptions.length > 0 && (
        <Card className="p-2">
          <h3 className="px-3 pt-3 pb-1 text-sm font-semibold">Your payout requests</h3>
          <ul className="divide-y divide-border">
            {redemptions.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-3 text-sm">
                <span className="min-w-0">
                  <span className="font-medium tabular-nums">{formatCoins(r.coins)} coins</span>
                  <span className="text-muted-foreground"> · {r.reward}</span>
                  {r.createdAt && <span className="block text-xs text-muted-foreground">{r.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                </span>
                <Badge tone={REDEMPTION_BADGES[r.status].tone}>{REDEMPTION_BADGES[r.status].label}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <RedeemDialog open={redeeming} balance={coins} threshold={threshold} email={email} onClose={() => setRedeeming(false)} onRequest={request} />
    </div>
  );
}
