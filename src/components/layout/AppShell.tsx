import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { Link, useLocation, useOutlet } from 'react-router';
import BottomNav from '@/components/layout/BottomNav';
import SiteHeader from '@/components/layout/SiteHeader';
import { onForegroundMessage } from '@/lib/messaging';
import { FOOTER_LINKS } from '@/lib/navigation';
import { showSnackbar } from '@/stores/snackbar';

function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>© 2021–{new Date().getFullYear()} Brain Quiz · For entertainment only, no real money.</p>
        <nav aria-label="Footer" className="-mx-2 flex flex-wrap">
          {FOOTER_LINKS.map(({ to, label }) => (
            <Link key={to} to={to} className="flex min-h-11 items-center rounded-lg px-2 transition-colors hover:text-foreground">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}

/** The one layout every page renders in: sticky header, page container, footer and the phone bottom nav. */
export default function AppShell() {
  const location = useLocation();
  const outlet = useOutlet();

  useEffect(() => onForegroundMessage((m) => showSnackbar(m.title, m.body)), []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-card px-4 py-2 font-medium shadow-lift focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main
          id="main"
          // Keyed by the first path segment: pages fade in, while admin sections (/admin/…) animate inside their own layout.
          key={location.pathname.split('/')[1]}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-8 sm:px-6 sm:pt-10"
        >
          {outlet}
        </motion.main>
      </AnimatePresence>
      <div className="pb-20 lg:pb-0">
        <SiteFooter />
      </div>
      <BottomNav />
    </div>
  );
}
