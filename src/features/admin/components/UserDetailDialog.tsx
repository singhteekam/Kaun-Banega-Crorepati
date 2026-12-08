import { Ban, Coins, ShieldCheck, Trophy, UserCheck, Gamepad2, type LucideIcon } from 'lucide-react';
import AlertDialog from '@/components/AlertDialog';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAsync } from '@/hooks/useAsync';
import { formatCoins } from '@/lib/admin-stats';
import { fetchMyResults } from '@/lib/api';
import { formatPrize } from '@/lib/stats';
import type { UserProfile } from '@/lib/types';

function Fact({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-muted/40 p-3">
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground uppercase">
        <Icon aria-hidden className="size-3.5" />
        {label}
      </span>
      <span className="text-lg font-bold tracking-tight tabular-nums">{value}</span>
    </div>
  );
}

/** A player's profile, coins and games, with the coin and ban actions. */
export function UserDetailDialog({ user, isMe, onClose, onAdjustCoins, onToggleBan }: {
  user: UserProfile | null;
  isMe: boolean;
  onClose: () => void;
  onAdjustCoins: (user: UserProfile) => void;
  onToggleBan: (user: UserProfile) => void;
}) {
  const email = user?.Email ?? '';
  const games = useAsync(() => fetchMyResults(email), [email], { errorTitle: 'Could not load this player’s games', enabled: email !== '' });
  const best = Math.max(0, ...(games.data ?? []).map((g) => g.Amount));

  return (
    <AlertDialog
      open={user != null}
      size="md"
      title={user?.Name ?? 'Unnamed player'}
      description={
        user && (
          <span className="flex flex-wrap items-center gap-2">
            <span className="break-all">{user.Email}</span>
            {user.Role === 'admin' ? <Badge tone="primary"><ShieldCheck aria-hidden />Admin</Badge> : <Badge>User</Badge>}
            {user.Banned ? <Badge tone="danger"><Ban aria-hidden />Banned</Badge> : <Badge tone="success">Active</Badge>}
          </span>
        )
      }
      icon={user && <Avatar name={user.Name ?? user.Email} src={user.PhotoURL} className="size-12" />}
      onDismiss={onClose}
      content={
        user && (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2">
              <Fact icon={Coins} label="Balance" value={formatCoins(user.Coins)} />
              <Fact icon={Coins} label="Earned" value={formatCoins(user.CoinsEarned)} />
              <Fact icon={Coins} label="Redeemed" value={formatCoins(user.CoinsRedeemed)} />
            </div>
            {games.loading ? (
              <div role="status" aria-label="Loading games" className="grid grid-cols-2 gap-2">
                <Skeleton className="h-[4.5rem]" />
                <Skeleton className="h-[4.5rem]" />
              </div>
            ) : games.error ? (
              <p className="text-sm text-danger">Games didn’t load: {games.error}</p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Fact icon={Gamepad2} label="Games played" value={String(games.data?.length ?? 0)} />
                <Fact icon={Trophy} label="Best prize" value={best > 0 ? formatPrize(best) : 'None yet'} />
              </div>
            )}
            <p className="text-muted-foreground">Last sign-in: {user['SignIn time']?.toLocaleString('en-IN') ?? 'Not yet'}</p>
          </div>
        )
      }
      actions={
        user && (
          <>
            {!isMe && (
              <Button variant={user.Banned ? 'outline' : 'danger-outline'} onClick={() => onToggleBan(user)}>
                {user.Banned ? <UserCheck aria-hidden /> : <Ban aria-hidden />}
                {user.Banned ? 'Unban player' : 'Ban player'}
              </Button>
            )}
            <Button onClick={() => onAdjustCoins(user)}>
              <Coins aria-hidden />
              Adjust coins
            </Button>
          </>
        )
      }
    />
  );
}
