import { useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import { NavLink, useLocation } from 'react-router';
import { Card } from '@/components/ui/card';
import { ADMIN_GROUPS, ADMIN_SECTIONS, adminHref } from '@/features/admin/sections';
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

/** Phones and tablets: every section as an outlined button in one swipeable row; the current one stays in view. */
function SectionChips() {
  const { pathname } = useLocation();
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [pathname]);

  return (
    <ul ref={row} className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:thin] sm:-mx-6 sm:scroll-px-6 sm:px-6">
      {ADMIN_SECTIONS.map(({ path, label, icon: Icon }) => (
        <li key={path} className="snap-start">
          <NavLink
            to={adminHref(path)}
            end
            className={({ isActive }) =>
              cn(
                'flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold whitespace-nowrap shadow-soft transition-[transform,background-color,border-color,color] duration-200 active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0',
                isActive
                  ? 'border-primary/40 bg-primary-soft text-primary-soft-foreground'
                  : 'border-input bg-card text-foreground hover:-translate-y-0.5 hover:bg-muted'
              )
            }
          >
            <Icon aria-hidden />
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

/** Admin navigation: a sticky sidebar from 1024px, a row of section buttons below that. */
export function AdminSidebar() {
  return (
    <aside className="mb-6 lg:sticky lg:top-24 lg:mb-0 lg:self-start">
      <nav aria-label="Admin sections" className="lg:hidden">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
          <ShieldCheck aria-hidden className="size-4 text-primary" />
          Admin sections
          <span className="font-normal text-muted-foreground">· swipe for more</span>
        </p>
        <SectionChips />
      </nav>
      <Card className="hidden p-3 lg:block">
        <nav aria-label="Admin sections">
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
