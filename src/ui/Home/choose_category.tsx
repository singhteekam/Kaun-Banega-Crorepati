import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Briefcase,
  Check,
  Clapperboard,
  FlaskConical,
  Landmark,
  LayoutGrid,
  Play,
  Shuffle,
  Sparkles,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { CardGridSkeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state';
import { useAsync } from '@/hooks/useAsync';
import { useStartGame } from '@/hooks/useStartGame';
import { fetchCategories } from '@/lib/api';
import { ALL_CATEGORIES_ID } from '@/lib/categories';
import type { Category } from '@/lib/types';
import { cn } from '@/lib/utils';

const ICONS: Record<string, LucideIcon> = {
  'KBC-Category-SportsAndGames': Trophy,
  'KBC-Category-BooksAndAuthors': BookOpen,
  'KBC-Category-ScienceAndTechnology': FlaskConical,
  'KBC-Category-Entertainment': Clapperboard,
  'KBC-Category-ReligionCultureAndMythology': Sparkles,
  'KBC-Category-Business': Briefcase,
  'KBC-Category-HeritageAndHistory': Landmark,
};

const ALL: Category = { id: ALL_CATEGORIES_ID, name: 'All categories', description: 'A mix of every topic, shuffled for each game.', order: 0, active: true };

function CategoryCard({ category, selected, index, onSelect }: { category: Category; selected: boolean; index: number; onSelect: () => void }) {
  const Icon = category.id === ALL_CATEGORIES_ID ? Shuffle : (ICONS[category.id] ?? LayoutGrid);
  return (
    <motion.button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.04, duration: 0.25 }}
      className={cn(
        'relative flex cursor-pointer flex-col rounded-2xl border bg-card p-5 text-left shadow-soft transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:shadow-lift',
        selected ? 'border-primary ring-4 ring-primary/15' : 'border-border'
      )}
    >
      <span
        className={cn(
          'flex size-11 items-center justify-center rounded-xl transition-colors',
          selected ? 'bg-gradient-primary text-primary-foreground' : 'bg-primary-soft text-primary-soft-foreground'
        )}
      >
        <Icon aria-hidden className="size-5" />
      </span>
      {selected && (
        <span className="absolute top-4 right-4 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check aria-hidden className="size-4" />
        </span>
      )}
      <span className="mt-4 font-semibold">{category.name}</span>
      <span className="mt-1 text-sm text-muted-foreground">{category.description}</span>
    </motion.button>
  );
}

export default function ChooseCategory() {
  const [selected, setSelected] = useState<Category>(ALL);
  const { start, pending } = useStartGame();
  const { data, loading, error, reload } = useAsync(fetchCategories, [], { errorTitle: 'Could not load categories' });
  const categories = (data ?? []).filter((c) => c.active);

  const playButton = (
    <Button size="lg" loading={pending != null} onClick={() => void start(selected.id, selected.name)}>
      {pending == null && <Play aria-hidden />}
      Play
    </Button>
  );

  return (
    <div>
      <PageHeader title="Choose category" description={`Selected: ${selected.name}. Pick a topic you know best, or mix them all.`} action={<div className="hidden sm:block">{playButton}</div>} />

      {loading ? (
        <CardGridSkeleton cards={8} label="Loading categories" />
      ) : error ? (
        <ErrorState title="Categories didn’t load" message={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-4">
            {[ALL, ...categories].map((c, i) => (
              <CategoryCard key={c.id} category={c} index={i} selected={selected.id === c.id} onSelect={() => setSelected(c)} />
            ))}
          </div>
          {categories.length === 0 && (
            <EmptyState
              className="mt-6"
              icon={<LayoutGrid aria-hidden />}
              title="No topic categories yet"
              description="You can still play “All categories”. Topic categories appear here once an admin publishes them."
            />
          )}
        </>
      )}

      {/* Phones: the Play button stays in reach above the bottom navigation. */}
      <div className="sticky bottom-20 z-30 mt-6 sm:hidden [&>button]:w-full">{playButton}</div>
    </div>
  );
}
