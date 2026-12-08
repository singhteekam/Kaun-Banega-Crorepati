import { LayoutGrid, LogIn, Megaphone, Sparkles } from 'lucide-react';
import { DailyChallenge } from '@/components/home/DailyChallenge';
import { HomeHero } from '@/components/home/HomeHero';
import { QuizCard } from '@/components/home/QuizCard';
import { PlayerStats } from '@/components/PlayerStats';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Section } from '@/components/ui/page-header';
import { CardGridSkeleton, Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { useStartGame } from '@/hooks/useStartGame';
import { fetchAppSettings, fetchCategories, fetchMyResults, fetchQuizzes } from '@/lib/api';
import { ALL_CATEGORIES_ID } from '@/lib/categories';
import { ROUTES } from '@/lib/navigation';
import { computeStats } from '@/lib/stats';
import { useAuthController } from '@/services/auth_controller';

export default function HomePage() {
  const user = useAuthController((s) => s.user);
  const { start, pending } = useStartGame();

  const home = useAsync(
    async () => {
      const [categories, quizzes, settings] = await Promise.all([fetchCategories(), fetchQuizzes(), fetchAppSettings()]);
      return { categories, quizzes: quizzes.filter((q) => q.featured), settings };
    },
    [],
    { errorTitle: 'Could not load the home page' }
  );
  const mine = useAsync(() => fetchMyResults(user?.email ?? ''), [user?.email], {
    errorTitle: 'Could not load your stats',
    enabled: Boolean(user?.email),
  });
  const stats = mine.data ? computeStats(mine.data, new Date()) : undefined;
  const settings = home.data?.settings;

  return (
    <div>
      {settings?.announcementActive && settings.announcementMessage && (
        <div role="status" className="mb-6 flex items-start gap-3 rounded-2xl border border-primary/20 bg-primary-soft p-4 text-primary-soft-foreground">
          <Megaphone aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p className="text-sm">
            {settings.announcementTitle && <strong className="mr-1 font-semibold">{settings.announcementTitle}</strong>}
            {settings.announcementMessage}
          </p>
        </div>
      )}

      <HomeHero
        name={user ? user.displayName ?? 'player' : null}
        playing={pending === ALL_CATEGORIES_ID}
        onPlay={() => void start(ALL_CATEGORIES_ID)}
      />

      <Section title="Your progress" description="Keep a daily streak going and unlock every achievement.">
        {user ? (
          <PlayerStats stats={stats} loading={mine.loading} />
        ) : (
          <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold">Playing as a guest</h3>
              <p className="mt-1 text-sm text-muted-foreground">Sign in to save your winnings, build streaks and join the leaderboard.</p>
            </div>
            <ButtonLink to={ROUTES.signIn}variant="secondary">
              <LogIn aria-hidden />
              Sign in
            </ButtonLink>
          </Card>
        )}
      </Section>

      <Section title="Today’s picks" description="A new daily challenge every midnight, plus quizzes hand-picked by our team.">
        {home.loading ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr]">
            <Skeleton className="h-64 rounded-2xl" />
            <CardGridSkeleton cards={2} label="Loading featured quizzes" />
          </div>
        ) : home.error || !home.data ? (
          <ErrorState title="Today’s picks didn’t load" message={home.error ?? 'Please try again.'} onRetry={home.reload} />
        ) : (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr]">
            {home.data.settings.dailyChallengeEnabled && (
              <DailyChallenge
                categories={home.data.categories}
                playedToday={stats?.playedToday ?? []}
                pending={pending != null && home.data.categories.some((c) => c.id === pending)}
                onPlay={(c) => void start(c.id, c.name)}
              />
            )}
            {home.data.quizzes.length === 0 ? (
              <EmptyState
                icon={<Sparkles aria-hidden />}
                title="No featured quizzes yet"
                description="New quizzes appear here as they are published. Until then, pick any category and start playing."
                action={
                  <ButtonLink to={ROUTES.chooseCategory}variant="secondary">
                    <LayoutGrid aria-hidden />
                    Browse categories
                  </ButtonLink>
                }
              />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
                {home.data.quizzes.map((quiz) => (
                  <QuizCard
                    key={quiz.id}
                    quiz={quiz}
                    categories={home.data?.categories ?? []}
                    pending={pending === quiz.category}
                    onPlay={() => void start(quiz.category, quiz.title)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </Section>

      <p className="mt-12 text-center text-sm text-muted-foreground">
        This game is only for entertainment purpose. We do not promise to give real money. A good internet connection is
        required for better performance.
      </p>
    </div>
  );
}
