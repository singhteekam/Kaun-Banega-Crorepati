import { ArrowRight, Sparkles } from 'lucide-react';
import CircularProgressIndicator from '@/components/CircularProgressIndicator';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { categoryLabel } from '@/lib/categories';
import type { Category, Quiz } from '@/lib/types';

const DIFFICULTY_TONE = { Easy: 'success', Medium: 'warning', Hard: 'danger' } as const;

/** A featured quiz: the whole card is one button that starts the game. */
export function QuizCard({ quiz, categories, pending, onPlay }: { quiz: Quiz; categories: Category[]; pending: boolean; onPlay: () => void }) {
  return (
    <Card interactive className="group relative">
      <button
        type="button"
        onClick={onPlay}
        disabled={pending}
        className="flex h-full w-full cursor-pointer flex-col p-5 text-left disabled:cursor-wait"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-foreground">
            <Sparkles aria-hidden className="size-5" />
          </span>
          <Badge tone={DIFFICULTY_TONE[quiz.difficulty]}>{quiz.difficulty}</Badge>
        </div>
        <h3 className="mt-4 font-semibold tracking-tight">{quiz.title}</h3>
        <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{quiz.description}</p>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{categoryLabel(quiz.category, categories)}</span>
          {pending ? (
            <CircularProgressIndicator label={`Loading ${quiz.title}`} className="size-5" />
          ) : (
            <ArrowRight aria-hidden className="size-4 text-primary transition-transform group-hover:translate-x-1" />
          )}
        </div>
      </button>
    </Card>
  );
}
