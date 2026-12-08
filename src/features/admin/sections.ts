import type { ComponentType } from 'react';
import {
  Activity,
  BellRing,
  BookOpen,
  CircleHelp,
  FileText,
  Gift,
  LayoutDashboard,
  LayoutGrid,
  Layers,
  MessageSquare,
  Settings,
  Trophy,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from '@/lib/navigation';

export const ADMIN_GROUPS = ['Overview', 'Players', 'Game', 'App'] as const;

export interface AdminSection {
  /** Path under /admin ("" is the dashboard). */
  path: string;
  label: string;
  description: string;
  icon: LucideIcon;
  group: (typeof ADMIN_GROUPS)[number];
  /** Loaded on demand, so players never download admin code. */
  load: () => Promise<{ default: ComponentType }>;
}

const named = <K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) => async () => ({ default: (await load())[name] });

/** Every admin section: the sidebar, the page header and the router all read this list. */
export const ADMIN_SECTIONS: AdminSection[] = [
  { path: '', label: 'Dashboard', group: 'Overview', icon: LayoutDashboard, description: 'Players, games and coins at a glance.', load: () => import('./pages/DashboardPage') },
  { path: 'activity', label: 'Activity log', group: 'Overview', icon: Activity, description: 'Recent player actions and every change made by an admin.', load: () => import('./pages/ActivityPage') },
  { path: 'users', label: 'Users', group: 'Players', icon: Users, description: 'Search players, change roles, ban accounts and adjust coins.', load: named(() => import('@/components/admin/UsersTab'), 'UsersTab') },
  { path: 'rewards', label: 'Rewards', group: 'Players', icon: Gift, description: 'Coin values, the redeem threshold and redemption requests.', load: () => import('./pages/RewardsPage') },
  { path: 'scores', label: 'Scores', group: 'Players', icon: Trophy, description: 'Finished games behind the leaderboard and player stats.', load: named(() => import('@/components/admin/ScoresTab'), 'ScoresTab') },
  { path: 'feedback', label: 'Feedback', group: 'Players', icon: MessageSquare, description: 'Bug reports and ideas sent from the Feedback page.', load: named(() => import('@/components/admin/FeedbackTab'), 'FeedbackTab') },
  { path: 'questions', label: 'Questions', group: 'Game', icon: CircleHelp, description: 'The question bank, filtered by category, mode and difficulty.', load: named(() => import('@/components/admin/QuestionsTab'), 'QuestionsTab') },
  { path: 'modes', label: 'Modes & unlocks', group: 'Game', icon: Layers, description: 'Ways to play, their levels and what unlocks each one.', load: () => import('./pages/ModesPage') },
  { path: 'categories', label: 'Categories', group: 'Game', icon: LayoutGrid, description: 'What players can pick on the Play page, and in which order.', load: named(() => import('@/components/admin/CategoriesTab'), 'CategoriesTab') },
  { path: 'quizzes', label: 'Quizzes', group: 'Game', icon: BookOpen, description: 'Themed quizzes featured on the home page.', load: named(() => import('@/components/admin/QuizzesTab'), 'QuizzesTab') },
  { path: 'notifications', label: 'Notifications', group: 'App', icon: BellRing, description: 'Push messages to players who turned notifications on.', load: named(() => import('@/components/admin/NotificationsTab'), 'NotificationsTab') },
  { path: 'content', label: 'Content', group: 'App', icon: FileText, description: 'The Privacy Policy and Terms players read in the app.', load: () => import('./pages/ContentPage') },
  { path: 'settings', label: 'Settings', group: 'App', icon: Settings, description: 'The home page announcement and daily challenge.', load: named(() => import('@/components/admin/SettingsTab'), 'SettingsTab') },
];

export const adminHref = (path: string) => (path ? `${ROUTES.admin}/${path}` : ROUTES.admin);

/** The section a pathname belongs to ("/admin/users" → Users); the dashboard for anything else. */
export function sectionForPath(pathname: string): AdminSection {
  const path = pathname.slice(ROUTES.admin.length).replace(/^\/|\/$/g, '');
  return ADMIN_SECTIONS.find((s) => s.path === path) ?? ADMIN_SECTIONS[0];
}
