import { useState } from 'react';
import { LogIn, LogOut, Mail, ShieldCheck, User as PersonIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Achievements, PlayerStats } from '@/components/PlayerStats';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PageHeader, Section } from '@/components/ui/page-header';
import { CoinWallet } from '@/components/rewards/CoinWallet';
import { EmptyState, ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { fetchMyResults } from '@/lib/api';
import { ROUTES } from '@/lib/navigation';
import { computeStats } from '@/lib/stats';
import { useAuthController } from '@/services/auth_controller';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

export default function MyAccount() {
  const navigate = useNavigate();
  const user = useAuthController((s) => s.user);
  const isAdmin = useAuthController((s) => s.isAdmin);
  const [signingOut, setSigningOut] = useState(false);
  const { data, loading, error, reload } = useAsync(() => fetchMyResults(user?.email ?? ''), [user?.email], {
    errorTitle: 'Could not load your stats',
    enabled: Boolean(user?.email),
  });

  const signOut = async () => {
    setSigningOut(true);
    try {
      await useAuthController.getState().signOutGoogle();
      void navigate(ROUTES.signIn, { replace: true });
      showSnackbar('Signed out', 'Signed out successfully');
    } catch (e) {
      showErrorToast('Could not sign out', describeError(e), () => void signOut());
    } finally {
      setSigningOut(false);
    }
  };

  if (user == null) {
    return (
      <div>
        <PageHeader title="Account" description="Your profile, stats and achievements." />
        <EmptyState
          icon={<PersonIcon aria-hidden />}
          title="Guest user"
          description="You’re playing as a guest. Sign in with Google to save games and build your profile."
          action={
            <ButtonLink to={ROUTES.signIn}>
              <LogIn aria-hidden />
              Sign in
            </ButtonLink>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Account"
        description="Your profile, stats and achievements."
        action={
          <Button variant="outline" loading={signingOut} onClick={() => void signOut()}>
            {!signingOut && <LogOut aria-hidden />}
            Sign Out
          </Button>
        }
      />
      <Card className="flex flex-col items-center gap-5 bg-gradient-hero p-6 text-center sm:flex-row sm:p-8 sm:text-left">
        <Avatar name={user.displayName ?? 'Player'} src={user.photoURL} className="size-20 text-xl ring-4" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <h2 className="text-2xl font-bold tracking-tight">{user.displayName ?? 'Player'}</h2>
            {isAdmin && (
              <Badge tone="primary">
                <ShieldCheck aria-hidden />
                Admin
              </Badge>
            )}
          </div>
          <p className="mt-1 flex items-center justify-center gap-2 break-all text-muted-foreground sm:justify-start">
            <Mail aria-hidden className="size-4 shrink-0" />
            {user.email}
          </p>
          <p className="mt-1 text-sm break-all text-muted-foreground">User ID: {user.uid}</p>
        </div>
      </Card>

      <Section title="Coins & rewards" description="Win coins in every game you finish and cash them in once you reach the payout threshold.">
        <CoinWallet user={user} />
      </Section>

      <Section title="Stats">
        {error ? <ErrorState title="Your stats didn’t load" message={error} onRetry={reload} /> : <PlayerStats stats={data ? computeStats(data, new Date()) : undefined} loading={loading} />}
      </Section>
      {data && (
        <Section title="Achievements">
          <Achievements stats={computeStats(data, new Date())} />
        </Section>
      )}
    </div>
  );
}
