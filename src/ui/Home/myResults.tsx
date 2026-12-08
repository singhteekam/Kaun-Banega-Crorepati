import { ChartColumn, LogIn, Play } from 'lucide-react';
import { Achievements, PlayerStats } from '@/components/PlayerStats';
import { ResultRow } from '@/components/ResultRow';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader, Section } from '@/components/ui/page-header';
import { ListSkeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { fetchMyResults } from '@/lib/api';
import { ROUTES } from '@/lib/navigation';
import { computeStats } from '@/lib/stats';
import { useAuthController } from '@/services/auth_controller';

export default function MyResults() {
  const user = useAuthController((s) => s.user);
  const { data, loading, error, reload } = useAsync(() => fetchMyResults(user?.email ?? ''), [user?.email], {
    errorTitle: 'Could not load your results',
    enabled: Boolean(user?.email),
  });
  const stats = data ? computeStats(data, new Date()) : undefined;

  if (user == null) {
    return (
      <div>
        <PageHeader title="My Results" description="Your games, winnings and achievements in one place." />
        <EmptyState
          icon={<ChartColumn aria-hidden />}
          title="Please login to view my results"
          description="Guest games aren’t saved. Sign in and every game you finish will show up here."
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
        title="My Results"
        description="Your games, winnings and achievements in one place."
        action={
          <ButtonLink to={ROUTES.home}>
            <Play aria-hidden />
            Play
          </ButtonLink>
        }
      />
      {error ? (
        <ErrorState title="Your results didn’t load" message={error} onRetry={reload} />
      ) : (
        <>
          <PlayerStats stats={stats} loading={loading} />
          {stats && (
            <Section title="Achievements" description="Unlock all six by playing a little every day.">
              <Achievements stats={stats} />
            </Section>
          )}
          <Section title="Game history" description="Newest first.">
            {loading ? (
              <ListSkeleton rows={5} label="Loading your games" />
            ) : !data || data.length === 0 ? (
              <EmptyState
                icon={<Play aria-hidden />}
                title="No games yet"
                description="Finish your first game and it will appear here with the amount you won."
                action={<ButtonLink to={ROUTES.home}>Play your first game</ButtonLink>}
              />
            ) : (
              <ol className="flex flex-col gap-2">
                {data.map((result, index) => (
                  <ResultRow key={result.id} result={result} index={index} />
                ))}
              </ol>
            )}
          </Section>
        </>
      )}
    </div>
  );
}
