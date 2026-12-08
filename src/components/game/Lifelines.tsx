import { cn } from '@/lib/utils';
import { LIFELINES } from '@/utils/methods';

export interface LifelineButton {
  used: boolean;
  onUse: () => void;
}

/** The four lifelines, in the order of LIFELINES (Audience Poll, 50:50, Phone Help, Flip the question). */
export function Lifelines({ buttons, disabled }: { buttons: LifelineButton[]; disabled: boolean }) {
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3">
      {LIFELINES.map(({ name, icon: Icon }, i) => {
        const { used, onUse } = buttons[i];
        return (
          <button
            key={name}
            type="button"
            aria-label={used ? `${name} (used)` : name}
            disabled={disabled || used}
            onClick={onUse}
            className={cn(
              'group flex min-h-20 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border p-2 text-center text-xs font-medium transition-[transform,box-shadow,background-color] duration-200 disabled:cursor-not-allowed sm:text-sm',
              used
                ? 'border-dashed border-border bg-muted text-muted-foreground'
                : 'border-border bg-card shadow-soft hover:-translate-y-0.5 hover:shadow-lift disabled:hover:translate-y-0 disabled:hover:shadow-soft'
            )}
          >
            <span
              className={cn(
                'relative flex size-10 items-center justify-center rounded-full',
                used ? 'bg-border/60' : 'bg-primary-soft text-primary-soft-foreground group-enabled:group-hover:scale-105'
              )}
            >
              <Icon aria-hidden className="size-5" />
              {used && <span aria-hidden className="absolute h-0.5 w-11 rotate-45 rounded bg-muted-foreground" />}
            </span>
            <span className="leading-tight">{name}</span>
          </button>
        );
      })}
    </div>
  );
}
