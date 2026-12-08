import { ChartColumn, Gamepad2, House, Info, MessageSquare, Settings, ShieldCheck, Trophy, User, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Only shown to users with the admin custom claim. */
  adminOnly?: boolean;
}

/** Main navigation: the header (desktop) and the bottom bar (phones) both render this list. */
export const NAV_ITEMS: NavItem[] = [
  { to: '/HomePage', label: 'Home', icon: House },
  { to: '/ChooseCategory', label: 'Play', icon: Gamepad2 },
  { to: '/Results', label: 'Leaderboard', icon: Trophy },
  { to: '/MyResults', label: 'My results', icon: ChartColumn },
  { to: '/Settings', label: 'Settings', icon: Settings },
  { to: '/admin', label: 'Admin', icon: ShieldCheck, adminOnly: true },
];

/** Secondary links in the footer. */
export const FOOTER_LINKS: NavItem[] = [
  { to: '/MyAccount', label: 'Account', icon: User },
  { to: '/About', label: 'About', icon: Info },
  { to: '/FeedBack', label: 'Feedback', icon: MessageSquare },
];

export const visibleNavItems = (isAdmin: boolean) => NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
