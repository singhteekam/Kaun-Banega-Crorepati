import { ChartColumn, FileText, Gamepad2, House, Info, MessageSquare, Settings, ShieldCheck, Trophy, User, type LucideIcon } from 'lucide-react';

/** Every page path in the app: lowercase and hyphenated. Links, redirects and the router all use these. */
export const ROUTES = {
  home: '/home',
  signIn: '/sign-in',
  signUp: '/sign-up',
  about: '/about',
  account: '/account',
  chooseCategory: '/choose-category',
  feedback: '/feedback',
  game: '/game',
  finalResult: '/final-result',
  myResults: '/my-results',
  leaderboard: '/leaderboard',
  settings: '/settings',
  admin: '/admin',
  privacy: '/privacy',
  terms: '/terms',
} as const;

/** Old mixed-case paths (from the original app and earlier links) mapped to their new path. */
export const LEGACY_REDIRECTS: Record<string, string> = {
  HomePage: ROUTES.home,
  SignInPage: ROUTES.signIn,
  MyAccount: ROUTES.account,
  ChooseCategory: ROUTES.chooseCategory,
  GameScreen: ROUTES.game,
  FinalPage: ROUTES.finalResult,
  MyResults: ROUTES.myResults,
  Results: ROUTES.leaderboard,
  SoundSettings: ROUTES.settings,
};

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Only shown to users with the admin custom claim. */
  adminOnly?: boolean;
}

/** Main navigation: the header (desktop) and the bottom bar (phones) both render this list. */
export const NAV_ITEMS: NavItem[] = [
  { to: ROUTES.home, label: 'Home', icon: House },
  { to: ROUTES.chooseCategory, label: 'Play', icon: Gamepad2 },
  { to: ROUTES.leaderboard, label: 'Leaderboard', icon: Trophy },
  { to: ROUTES.myResults, label: 'My results', icon: ChartColumn },
  { to: ROUTES.settings, label: 'Settings', icon: Settings },
  { to: ROUTES.admin, label: 'Admin', icon: ShieldCheck, adminOnly: true },
];

/** Secondary links in the footer. */
export const FOOTER_LINKS: NavItem[] = [
  { to: ROUTES.account, label: 'Account', icon: User },
  { to: ROUTES.about, label: 'About', icon: Info },
  { to: ROUTES.feedback, label: 'Feedback', icon: MessageSquare },
  { to: ROUTES.privacy, label: 'Privacy', icon: ShieldCheck },
  { to: ROUTES.terms, label: 'Terms', icon: FileText },
];

export const visibleNavItems = (isAdmin: boolean) => NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
