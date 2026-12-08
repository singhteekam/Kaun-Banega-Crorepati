import { cn } from '@/lib/utils';

/** Accessible on/off switch with a 44px tap target. Label it with aria-labelledby. */
export default function Switch({
  value,
  onChanged,
  disabled = false,
  'aria-labelledby': labelledBy,
}: {
  value: boolean;
  onChanged: (value: boolean) => void;
  disabled?: boolean;
  'aria-labelledby'?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-labelledby={labelledBy}
      disabled={disabled}
      onClick={() => onChanged(!value)}
      className="group flex h-11 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span
        className={cn(
          'relative h-7 w-12 rounded-full transition-colors duration-200',
          value ? 'bg-primary' : 'bg-input',
          'group-hover:brightness-105'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-soft transition-transform duration-200 ease-out',
            value && 'translate-x-5'
          )}
        />
      </span>
    </button>
  );
}
