import { useState } from 'react';
import { Activity, ShieldCheck, User } from 'lucide-react';
import { AdminTable } from '@/components/admin/AdminTable';
import { Badge } from '@/components/ui/badge';
import { useAsync } from '@/hooks/useAsync';
import { listAdminActivity, listFeedback, listRedemptions, listUsers } from '@/lib/admin-api';
import { buildActivityFeed, timeAgo, type ActivityItem } from '@/lib/admin-stats';
import { fetchCategories, fetchRecentResults } from '@/lib/api';
import { cn } from '@/lib/utils';

const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'player', label: 'Players' },
  { id: 'admin', label: 'Admins' },
] as const;
type Filter = (typeof FILTERS)[number]['id'];

async function loadFeed(): Promise<ActivityItem[]> {
  const [admin, results, feedback, redemptions, users, categories] = await Promise.all([
    listAdminActivity(),
    fetchRecentResults(150),
    listFeedback(),
    listRedemptions(100),
    listUsers(),
    fetchCategories(),
  ]);
  return buildActivityFeed({ admin, results, feedback, redemptions, users, categories });
}

export default function ActivityPage() {
  const feed = useAsync(loadFeed, [], { errorTitle: 'Could not load the activity log' });
  const [filter, setFilter] = useState<Filter>('all');
  const now = new Date();
  const items = feed.data?.filter((item) => filter === 'all' || item.kind === filter);

  return (
    <AdminTable
      noun="entries"
      items={items}
      loading={feed.loading}
      error={feed.error}
      onRetry={feed.reload}
      getKey={(item) => item.id}
      getSearchText={(item) => `${item.actor} ${item.action} ${item.detail}`}
      toolbar={
        <div role="group" aria-label="Show" className="flex rounded-xl border border-border bg-card p-1 shadow-soft">
          {FILTERS.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
              className={cn(
                'min-h-9 flex-1 cursor-pointer rounded-lg px-3 text-sm font-medium transition-colors duration-200',
                filter === id ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      }
      empty={{
        icon: <Activity aria-hidden />,
        title: filter === 'admin' ? 'No admin changes yet' : 'Nothing has happened yet',
        description:
          filter === 'admin'
            ? 'Every change made in this panel, like editing a question or approving a redemption, is listed here.'
            : 'Games, sign-ins, feedback and redemption requests appear here as players use Brain Quiz.',
      }}
      columns={[
        {
          header: 'When',
          cell: (item) => <time dateTime={item.at.toISOString()} title={item.at.toLocaleString('en-IN')}>{timeAgo(item.at, now)}</time>,
          className: 'whitespace-nowrap text-muted-foreground',
        },
        {
          header: 'Who',
          cell: (item) => (
            <span className="flex items-center justify-end gap-2 md:justify-start">
              {item.kind === 'admin' ? <Badge tone="primary"><ShieldCheck aria-hidden />Admin</Badge> : <Badge><User aria-hidden />Player</Badge>}
              <span className="max-w-48 truncate font-medium">{item.actor}</span>
            </span>
          ),
        },
        { header: 'Action', cell: (item) => <span className="font-medium">{item.action}</span> },
        { header: 'Details', cell: (item) => <span className="block max-w-sm text-muted-foreground md:line-clamp-2">{item.detail || '—'}</span> },
      ]}
    />
  );
}
