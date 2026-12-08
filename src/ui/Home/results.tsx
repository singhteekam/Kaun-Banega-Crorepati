import { useMemo, useState } from 'react';
import { History, LogIn, Search, Trophy } from 'lucide-react';
import { Podium } from '@/components/Podium';
import { ResultRow } from '@/components/ResultRow';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SearchInput } from '@/components/ui/field';
import { PageHeader } from '@/components/ui/page-header';
import { ListSkeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { fetchRecentResults } from '@/lib/api';
import { ROUTES } from '@/lib/navigation';
import { leaderboard } from '@/lib/stats';
import { cn } from '@/lib/utils';
import { useAuthController } from '@/services/auth_controller';

const TABS = [
  { id: 'top', label: 'Top players', icon: Trophy },
  { id: 'recent', label: 'Recent games', icon: History },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function Results() {
  const user = useAuthController((s) => s.user);
  const [tab, setTab] = useState<Tab>('top');
  const [search, setSearch] = useState('');
  const { data, loading, error, reload } = useAsync(() => fetchRecentResults(), [], {
    errorTitle: 'Could not load the leaderboard',
    enabled: user != null,
  });

  const ranked = useMemo(() => leaderboard(data ?? []), [data]);
  const list = tab === 'top' ? ranked : (data ?? []);
  const term = search.trim().toLowerCase();
  const filtered = term ? list.filter((r) => (r.Name ?? '').toLowerCase().includes(term)) : list;

  return (
    <div>
      <PageHeader title="Leaderboard" description="The best single-game winnings of every player, and the latest games played." />

      {user == null ? (
        <EmptyState
          icon={<Trophy aria-hidden />}
          title="Please login to view all results"
          description="Sign in with Google to see the leaderboard and get your own name on it."
          action={
            <ButtonLink to={ROUTES.signIn}>
              <LogIn aria-hidden />
              Sign in
            </ButtonLink>
          }
        />
      ) : loading ? (
        <ListSkeleton rows={6} label="Loading results" />
      ) : error ? (
        <ErrorState title="The leaderboard didn’t load" message={error} onRetry={reload} />
      ) : list.length === 0 ? (
        <EmptyState
          icon={<Trophy aria-hidden />}
          title="No games played yet"
          description="Be the first name on the board. Finish a game and your score shows up here."
          action={<ButtonLink to={ROUTES.home}>Play now</ButtonLink>}
        />
      ) : (
        <>
          {tab === 'top' && !term && ranked.length >= 3 && (
            <Card className="mb-6 px-4 pt-6 pb-0 sm:px-10">
              <Podium top={ranked.slice(0, 3)} />
            </Card>
          )}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="tablist" aria-label="Results view" className="inline-flex rounded-xl bg-muted p-1">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    'flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors',
                    tab === id ? 'bg-card text-foreground shadow-soft' : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon aria-hidden className="size-4" />
                  {label}
                </button>
              ))}
            </div>
            <SearchInput label="Search players" icon={<Search aria-hidden />} value={search} onChange={(e) => setSearch(e.target.value)} className="sm:w-64" />
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={<Search aria-hidden />} title="No players match" description={`Nobody called “${search}” has played yet. Check the spelling or clear the search.`} />
          ) : (
            <ol className="flex flex-col gap-2">
              {filtered.map((result, index) => (
                <ResultRow key={result.id} result={result} index={index} rank={tab === 'top' ? ranked.indexOf(result) + 1 : undefined} />
              ))}
            </ol>
          )}
        </>
      )}
    </div>
  );
}
