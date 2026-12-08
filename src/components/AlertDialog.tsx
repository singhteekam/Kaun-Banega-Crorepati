import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AlertDialogProps {
  open: boolean;
  title: ReactNode;
  description?: ReactNode;
  content?: ReactNode;
  actions?: ReactNode;
  /** Icon shown above the title. */
  icon?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** Backdrop tap, Escape and the close button. */
  onDismiss: () => void;
}

const WIDTHS = { sm: 'sm:max-w-sm', md: 'sm:max-w-md', lg: 'sm:max-w-2xl' } as const;

/** Modal dialog: a bottom sheet on phones, a centred card from 640px up. */
export default function AlertDialog({ open, title, description, content, actions, icon, size = 'sm', onDismiss }: AlertDialogProps) {
  const titleId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  // Read through a ref so a new onDismiss on every render doesn't re-run the effect and pull focus out of a field.
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-overlay backdrop-blur-[2px] sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          onClick={onDismiss}
        >
          <motion.div
            ref={boxRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-border bg-card text-card-foreground shadow-lift outline-none sm:rounded-3xl',
              WIDTHS[size]
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Close"
              onClick={onDismiss}
              className="absolute top-3 right-3 flex size-10 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X aria-hidden className="size-5" />
            </button>
            <div className="overflow-y-auto px-6 pt-6 pb-4">
              {icon && (
                <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground [&_svg]:size-6">
                  {icon}
                </div>
              )}
              <h2 id={titleId} className="pr-8 text-xl font-semibold tracking-tight">
                {title}
              </h2>
              {description && <div className="mt-2 text-sm text-muted-foreground">{description}</div>}
              {content != null && <div className="mt-4 text-sm leading-relaxed">{content}</div>}
            </div>
            {actions != null && (
              <div className="flex flex-col-reverse gap-2 border-t border-border bg-muted/40 px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end [&>*]:w-full sm:[&>*]:w-auto">
                {actions}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
