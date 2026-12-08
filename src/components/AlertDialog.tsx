import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface AlertDialogProps {
  open: boolean;
  title: ReactNode;
  content?: ReactNode;
  actions?: ReactNode;
  /** AlertDialog.backgroundColor; defaults to the dark dialogBackgroundColor (grey[800]). */
  backgroundColor?: string;
  /** The content takes all the height the dialog may use (a chart without an intrinsic size). */
  fillHeight?: boolean;
  /** Fixed dialog width, for content whose intrinsic width is below the 280px minimum (IntrinsicWidth). */
  width?: number;
  /** Barrier tap / Escape (showDialog barrierDismissible: true). */
  onDismiss: () => void;
}

// showDialog + Material 2 AlertDialog (Flutter 2): black54 barrier, 150ms ease-out fade, insetPadding 40x24,
// min width 280, radius 4, elevation 24; title 24/24/24/(content ? 0 : 20), content 24/20/24/24,
// actions right-aligned with 8px padding and spacing.
export default function AlertDialog({
  open,
  title,
  content,
  actions,
  backgroundColor,
  fillHeight = false,
  width,
  onDismiss,
}: AlertDialogProps) {
  const titleId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onDismiss]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/54 px-10 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          onClick={onDismiss}
        >
          <div
            ref={boxRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className={`flex max-h-full max-w-full min-w-[280px] flex-col rounded-[4px] font-[Roboto,sans-serif] text-white shadow-[0_11px_15px_-7px_rgba(0,0,0,0.2),0_24px_38px_3px_rgba(0,0,0,0.14),0_9px_46px_8px_rgba(0,0,0,0.12)] outline-none ${fillHeight ? 'h-full' : ''} ${width == null ? 'w-fit' : ''}`}
            style={{ backgroundColor: backgroundColor ?? 'var(--color-md-dialog)', width }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id={titleId}
              className={`shrink-0 px-6 pt-6 ${content != null ? '' : 'pb-5'} text-[20px] leading-[normal] font-medium`}
            >
              {title}
            </h2>
            {content != null && (
              <div
                className={`flex min-h-0 flex-col px-6 pt-5 pb-6 text-[16px] leading-[normal] ${fillHeight ? 'flex-1' : 'shrink'}`}
              >
                {content}
              </div>
            )}
            {actions != null && <div className="flex shrink-0 flex-wrap justify-end gap-x-2 p-2">{actions}</div>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
