import { motion } from 'motion/react';
import { CircleQuestionMark, LayoutGrid, Play, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { ROUTES } from '@/lib/navigation';
import { formatPrize } from '@/lib/stats';
import { amount } from '@/utils/data';
import { showInstruction } from '@/utils/methods';

const LADDER_PREVIEW = [15, 14, 13, 8, 3];

/** Landing hero: greeting, the main Play action and a glimpse of the prize ladder. */
export function HomeHero({ name, playing, onPlay }: { name: string | null; playing: boolean; onPlay: () => void }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-gradient-hero px-6 py-10 shadow-soft sm:px-10 sm:py-14">
      <div aria-hidden className="absolute -top-20 -right-20 size-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
        <div>
          <Badge tone="primary">
            <Sparkles aria-hidden />
            Prize up to ₹50 crore
          </Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-balance sm:text-5xl">
            {name ? `Hi, ${name}` : 'Guest user'}
            <span className="block text-muted-foreground">Ready for the hot seat?</span>
          </h1>
          <p className="mt-4 max-w-lg text-muted-foreground sm:text-lg">
            Answer 16 questions, lean on four lifelines and walk away a crorepati. Every game takes about five minutes.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button size="lg" loading={playing} onClick={onPlay}>
              {!playing && <Play aria-hidden />}
              Play
            </Button>
            <ButtonLink to={ROUTES.chooseCategory} variant="outline" size="lg">
              <LayoutGrid aria-hidden />
              Categories
            </ButtonLink>
            <Button variant="outline" size="lg" onClick={() => void showInstruction()}>
              <CircleQuestionMark aria-hidden />
              Instructions
            </Button>
          </div>
        </div>
        <ol aria-label="Prize ladder preview" className="hidden w-64 flex-col gap-2 md:flex">
          {LADDER_PREVIEW.map((index, i) => (
            <motion.li
              key={index}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.07, duration: 0.3 }}
              className={
                i === 0
                  ? 'flex items-center justify-between rounded-xl bg-gradient-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-primary'
                  : 'flex items-center justify-between rounded-xl border border-border bg-card/80 px-4 py-2.5 text-sm shadow-soft'
              }
            >
              <span className={i === 0 ? '' : 'text-muted-foreground'}>Q{index + 1}</span>
              <span className="font-semibold tabular-nums">{formatPrize(amount[index])}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
