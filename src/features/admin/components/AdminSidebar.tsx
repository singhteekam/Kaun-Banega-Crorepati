import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';
import { Card } from '@/components/ui/card';
import { ADMIN_GROUPS, ADMIN_SECTIONS, adminHref, sectionForPath } from '@/features/admin/sections';
import { useAdminNav } from '@/features/admin/stores/adminNav';
import { cn } from '@/lib/utils';

function SectionLinks() {
  return (
    <div className="flex flex-col gap-5">
      {ADMIN_GROUPS.map((group) => (
        <div key={group}>
          <p className="mb-1.5 px-3 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{group}</p>
          <ul className="flex flex-col gap-0.5">
            {ADMIN_SECTIONS.filter((s) => s.group === group).map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <NavLink
                  to={adminHref(path)}
                  end
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-200 [&_svg]:size-[1.1rem] [&_svg]:shrink-0',
                      isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )
                  }
                >
                  <Icon aria-hidden />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Admin navigation: a sticky sidebar from 1024px, a collapsible section menu below that. */
export function AdminSidebar() {
  const { pathname } = useLocation();
  const open = useAdminNav((s) => s.open);
  const toggle = useAdminNav((s) => s.toggle);
  const setOpen = useAdminNav((s) => s.setOpen);
  const current = sectionForPath(pathname);
  const CurrentIcon = current.icon;

  useEffect(() => setOpen(false), [pathname, setOpen]);

  return (
    <aside className="mb-6 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
      <Card className="p-2 lg:p-3">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="admin-section-links"
          onClick={toggle}
          className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold transition-colors hover:bg-muted lg:hidden"
        >
          <CurrentIcon aria-hidden className="size-[1.1rem] text-primary" />
          <span className="flex-1">{current.label}</span>
          <span className="text-xs font-medium text-muted-foreground">All sections</span>
          <ChevronDown aria-hidden className={cn('size-4 text-muted-foreground transition-transform duration-200', open && 'rotate-180')} />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.nav
              id="admin-section-links"
              aria-label="Admin sections"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden lg:hidden"
            >
              <div className="px-1 pt-4 pb-2">
                <SectionLinks />
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
        <nav aria-label="Admin sections" className="hidden lg:block">
          <p className="mb-4 flex items-center gap-2 px-3 pt-1 text-sm font-semibold">
            <ShieldCheck aria-hidden className="size-4 text-primary" />
            Admin panel
          </p>
          <SectionLinks />
        </nav>
      </Card>
    </aside>
  );
}
