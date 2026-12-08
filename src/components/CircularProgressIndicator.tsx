import { cn } from '@/lib/utils';

/** Indeterminate spinner in the primary colour. */
export default function CircularProgressIndicator({ label = 'Loading', className }: { label?: string; className?: string }) {
  return (
    <svg role="progressbar" aria-label={label} viewBox="0 0 36 36" className={cn('size-9 animate-spin [animation-duration:1.1s]', className)}>
      <circle cx={18} cy={18} r={15} fill="none" stroke="var(--border)" strokeWidth={4} />
      <circle cx={18} cy={18} r={15} fill="none" stroke="var(--primary)" strokeWidth={4} strokeLinecap="round" strokeDasharray="30 95" />
    </svg>
  );
}
