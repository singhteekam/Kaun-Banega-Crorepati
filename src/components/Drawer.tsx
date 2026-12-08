import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';

// Scaffold drawer (Material 2, dark theme): 304px wide, canvasColor grey[850], elevation 16,
// slides in from the left over a black54 scrim in 246ms (fastOutSlowIn). Scrim tap / Escape closes it.
export default function Drawer({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40">
          <motion.div
            className="absolute inset-0 bg-black/54"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.246, ease: [0.4, 0, 0.2, 1] }}
            onClick={onClose}
          />
          <motion.nav
            ref={panelRef}
            aria-label={label}
            tabIndex={-1}
            className="absolute inset-y-0 left-0 w-[304px] overflow-y-auto bg-[#303030] text-white shadow-[0_8px_10px_-5px_rgba(0,0,0,0.2),0_16px_24px_2px_rgba(0,0,0,0.14),0_6px_30px_5px_rgba(0,0,0,0.12)] outline-none"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.246, ease: [0.4, 0, 0.2, 1] }}
          >
            {children}
          </motion.nav>
        </div>
      )}
    </AnimatePresence>
  );
}
