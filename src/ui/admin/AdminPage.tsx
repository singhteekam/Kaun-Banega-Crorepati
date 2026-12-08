import type { ComponentType } from 'react';
import { motion } from 'motion/react';
import { BellRing, BookOpen, CircleHelp, LayoutGrid, LogIn, MessageSquare, Settings, ShieldAlert, ShieldCheck, Trophy, Users, type LucideIcon } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { CategoriesTab } from '@/components/admin/CategoriesTab';
import { FeedbackTab } from '@/components/admin/FeedbackTab';
import { NotificationsTab } from '@/components/admin/NotificationsTab';
import { QuestionsTab } from '@/components/admin/QuestionsTab';
import { QuizzesTab } from '@/components/admin/QuizzesTab';
import { ScoresTab } from '@/components/admin/ScoresTab';
import { SettingsTab } from '@/components/admin/SettingsTab';
import { UsersTab } from '@/components/admin/UsersTab';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { ListSkeleton, Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/state';
import { ROUTES } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useAuthController } from '@/services/auth_controller';

interface AdminSection {
  id: string;
  label: string;
  icon: LucideIcon;
  description: string;
  Component: ComponentType;
}

const SECTIONS: AdminSection[] = [
  { id: 'users', label: 'Users', icon: Users, description: 'Players, their accounts and who has admin access.', Component: UsersTab },
  { id: 'quizzes', label: 'Quizzes', icon: BookOpen, description: 'Themed quizzes featured on the home page.', Component: QuizzesTab },
  { id: 'questions', label: 'Questions', icon: CircleHelp, description: 'The question bank of every category, lifelines included.', Component: QuestionsTab },
  { id: 'categories', label: 'Categories', icon: LayoutGrid, description: 'What players can pick on the Play page, and in which order.', Component: CategoriesTab },
  { id: 'scores', label: 'Scores', icon: Trophy, description: 'Finished games behind the leaderboard and player stats.', Component: ScoresTab },
  { id: 'notifications', label: 'Notifications', icon: BellRing, description: 'Push messages to players who turned notifications on.', Component: NotificationsTab },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare, description: 'Bug reports and ideas sent from the Feedback page.', Component: FeedbackTab },
  { id: 'settings', label: 'Settings', icon: Settings, description: 'The home page announcement and daily challenge.', Component: SettingsTab },
];

const HEADER = { title: 'Admin', description: 'Manage everything players see in Brain Quiz.' };

export default function AdminPage() {
  const user = useAuthController((s) => s.user);
  const isAdmin = useAuthController((s) => s.isAdmin);
  const authReady = useAuthController((s) => s.authReady);
  const [params, setParams] = useSearchParams();
  const active = SECTIONS.find((s) => s.id === params.get('tab')) ?? SECTIONS[0];

  if (!authReady) {
    return (
      <div>
        <PageHeader {...HEADER} />
        <Skeleton className="mb-6 h-12 rounded-2xl" />
        <ListSkeleton rows={5} label="Checking your access" />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div>
        <PageHeader {...HEADER} />
        <EmptyState
          icon={<ShieldAlert aria-hidden />}
          title="Admins only"
          description={
            user
              ? `${user.email ?? 'This account'} doesn’t have admin access. Ask an existing admin to give you the admin role, then sign in again.`
              : 'Sign in with an admin account to open the admin panel.'
          }
          action={
            user ? (
              <ButtonLink to={ROUTES.home}variant="secondary">Back to home</ButtonLink>
            ) : (
              <ButtonLink to={ROUTES.signIn}><LogIn aria-hidden />Sign in</ButtonLink>
            )
          }
        />
      </div>
    );
  }

  const { Component } = active;

  return (
    <div>
      <PageHeader title={HEADER.title} description={HEADER.description} action={
          <Badge tone="primary" className="max-w-full py-1">
            <ShieldCheck aria-hidden />
            <span className="truncate">{user.email}</span>
          </Badge>
        }
      />
      <nav aria-label="Admin sections" className="-mx-4 mb-6 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-soft sm:w-auto sm:flex-wrap">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <button
                type="button"
                aria-current={id === active.id ? 'page' : undefined}
                onClick={() => setParams({ tab: id }, { replace: true })}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition-colors duration-200 [&_svg]:size-4',
                  id === active.id ? 'bg-primary-soft text-primary-soft-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                <Icon aria-hidden />
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <motion.section
        key={active.id}
        aria-labelledby="admin-section-title"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
      >
        <h2 id="admin-section-title" className="text-lg font-semibold tracking-tight sm:text-xl">{active.label}</h2>
        <p className="mt-1 mb-5 text-sm text-muted-foreground">{active.description}</p>
        <Component />
      </motion.section>
    </div>
  );
}
