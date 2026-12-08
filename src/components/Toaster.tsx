import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useSnackbar, type ToastVariant } from '@/stores/snackbar';
import { cn } from '@/lib/utils';

const ICONS: Record<ToastVariant, typeof Info> = { default: Info, success: CircleCheck, error: TriangleAlert };
const ICON_TONE: Record<ToastVariant, string> = { default: 'text-primary', success: 'text-success', error: 'text-danger' };

/** Renders the toast queue: top-centre on phones (clear of the bottom nav), bottom-right on larger screens. */
export default function Toaster() {
  const toasts = useSnackbar((s) => s.toasts);
  const dismiss = useSnackbar((s) => s.dismiss);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-3 sm:top-auto sm:right-4 sm:bottom-4 sm:left-auto sm:items-end"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = ICONS[toast.variant];
          return (
            <motion.div
              key={toast.id}
              layout
              role={toast.variant === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-lift"
            >
              <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', ICON_TONE[toast.variant])} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.message && <p className="mt-0.5 text-sm text-muted-foreground">{toast.message}</p>}
                {toast.action && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.action?.onClick();
                      dismiss(toast.id);
                    }}
                    className="mt-2 min-h-9 cursor-pointer rounded-lg bg-primary-soft px-3 text-sm font-semibold text-primary-soft-foreground transition-colors hover:brightness-95"
                  >
                    {toast.action.label}
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => dismiss(toast.id)}
                className="-m-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X aria-hidden className="size-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
