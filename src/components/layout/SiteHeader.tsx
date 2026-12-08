import { LogIn, Moon, ShieldCheck, Sun } from 'lucide-react';
import { Link, NavLink } from 'react-router';
import { Avatar } from '@/components/ui/avatar';
import { ButtonLink } from '@/components/ui/button';
import { ASSETS } from '@/lib/assets';
import { ROUTES, visibleNavItems } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useAuthController } from '@/services/auth_controller';
import { useTheme } from '@/stores/theme';

const iconButton =
  'flex size-11 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&_svg]:size-5';

export function Brand() {
  return (
    <Link to={ROUTES.home}className="flex min-h-11 items-center gap-2.5 rounded-xl pr-2 font-bold tracking-tight">
      <img src={ASSETS.logo} alt="" className="size-9 rounded-full shadow-soft" />
      <span className="text-lg">Brain Quiz</span>
    </Link>
  );
}

function ThemeToggle() {
  const preference = useTheme((s) => s.preference);
  const setPreference = useTheme((s) => s.setPreference);
  const isDark =
    preference === 'dark' || (preference === 'system' && document.documentElement.getAttribute('data-theme') === 'dark');
  return (
    <button
      type="button"
      className={iconButton}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light theme' : 'Dark theme'}
      onClick={() => setPreference(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </button>
  );
}

/** Sticky top bar: brand, the main navigation from 1024px up, theme switch and the account button. */
export default function SiteHeader() {
  const user = useAuthController((s) => s.user);
  const isAdmin = useAuthController((s) => s.isAdmin);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Brand />
        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 lg:flex">
          {visibleNavItems(isAdmin).map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors [&_svg]:size-4',
                  isActive ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )
              }
            >
              <Icon aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          {isAdmin && (
            <Link to={ROUTES.admin}className={cn(iconButton, 'lg:hidden')} aria-label="Admin panel" title="Admin panel">
              <ShieldCheck aria-hidden />
            </Link>
          )}
          <ThemeToggle />
          {user ? (
            <Link
              to={ROUTES.account}
              aria-label="Your account"
              title="Your account"
              className="ml-1 flex size-11 items-center justify-center rounded-full transition-transform hover:scale-105"
            >
              <Avatar name={user.displayName ?? user.email ?? 'Player'} src={user.photoURL} className="size-9" />
            </Link>
          ) : (
            <ButtonLink to={ROUTES.signIn}variant="secondary" size="sm" className="ml-1">
              <LogIn aria-hidden />
              Sign in
            </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
