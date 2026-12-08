import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import { NAV_ITEMS } from '@/lib/navigation';
import { cn } from '@/lib/utils';

/** Phone navigation fixed to the bottom of the screen (hidden from 1024px up, where the header shows the links). */
export default function BottomNav() {
  const items = NAV_ITEMS.filter((item) => !item.adminOnly);
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/70 bg-background/90 pb-safe backdrop-blur-lg lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="bottom-nav-active"
                      className="absolute top-1.5 h-8 w-14 rounded-full bg-primary-soft"
                      transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                    />
                  )}
                  <Icon aria-hidden className="relative mt-1 size-5" />
                  <span className="relative">{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
