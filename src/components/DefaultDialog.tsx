import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useDialog } from '@/stores/dialog';

// Renders Get.defaultDialog: Material AlertDialog (dark theme) with title/content padding 8,
// radius 20, 16px gap before a centred Wrap of actions (spacing 8), fade-in 200ms.
export default function DefaultDialog() {
  const current = useDialog((s) => s.current);
  const back = useDialog((s) => s.back);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!current) return;
    boxRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') back();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [current, back]);

  const leanCancel = current?.onCancel != null || current?.textCancel != null;
  const leanConfirm = current?.onConfirm != null || current?.textConfirm != null;
  const titleId = current ? `default-dialog-title-${current.id}` : undefined;

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          key={current.id}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/54 px-10 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          onClick={() => {
            if (current.barrierDismissible !== false) back();
          }}
        >
          <div
            ref={boxRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            className="flex max-h-full min-w-[280px] flex-col overflow-auto rounded-[20px] bg-[var(--color-md-dialog)] font-[Roboto,sans-serif] text-white shadow-[0_11px_15px_-7px_rgba(0,0,0,0.2),0_24px_38px_3px_rgba(0,0,0,0.14),0_9px_46px_8px_rgba(0,0,0,0.12)] outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id={titleId} className="p-2 text-center text-[20px] leading-[normal] font-medium" style={current.titleStyle}>
              {current.title ?? 'Alert'}
            </h2>
            <div className="flex flex-col items-center p-2 text-[16px] leading-[normal]">
              {current.content ?? <p className="text-center">{current.middleText ?? 'Dialog made in 3 lines of code'}</p>}
              <div className="h-4 shrink-0" />
              <div className="flex flex-wrap justify-center gap-2">
                {current.actions}
                {leanCancel && (
                  <button
                    type="button"
                    className="min-h-9 min-w-16 rounded-full border-2 border-[var(--color-md-teal-accent)] px-[15px] py-2 text-[14px] leading-[normal] font-medium text-[var(--color-md-teal-accent)] transition-colors hover:bg-[var(--color-md-teal-accent)]/8 focus-visible:bg-[var(--color-md-teal-accent)]/24 focus-visible:outline-none"
                    onClick={() => {
                      current.onCancel?.();
                      back();
                    }}
                  >
                    {current.textCancel ?? 'Cancel'}
                  </button>
                )}
                {leanConfirm && (
                  // GetX confirm: TextButton with buttonColor background (default colorScheme.secondary),
                  // radius 20, text in confirmTextColor (default dark theme backgroundColor grey[700]).
                  <button
                    type="button"
                    className="min-h-9 min-w-16 cursor-pointer rounded-[20px] p-2 text-[14px] leading-[normal] font-medium tracking-[1.25px] transition-[filter] duration-200 hover:brightness-110 focus-visible:brightness-125 focus-visible:outline-none active:brightness-125"
                    style={{
                      backgroundColor: current.buttonColor ?? 'var(--color-md-teal-accent)',
                      color: current.confirmTextColor ?? '#616161',
                    }}
                    onClick={() => current.onConfirm?.()}
                  >
                    {current.textConfirm ?? 'Ok'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
