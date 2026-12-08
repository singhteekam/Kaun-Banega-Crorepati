import { Navigate, type RouteObject } from 'react-router';
import App from './App';
import AppShell from '@/components/layout/AppShell';
import { LEGACY_REDIRECTS, ROUTES } from '@/lib/navigation';
import About from '@/ui/Home/about';
import MyAccount from '@/ui/Home/account';
import ChooseCategory from '@/ui/Home/choose_category';
import FeedBack from '@/ui/Home/feedback';
import FinalPage from '@/ui/Home/finalPage';
import GameScreen from '@/ui/Home/game_screen';
import MyResults from '@/ui/Home/myResults';
import Results from '@/ui/Home/results';
import Settings from '@/ui/Home/settings';
import HomePage from '@/ui/homepage';
import SignInPage from '@/ui/sign_in_page';
import FirstScreen from '@/ui/splash_screen';

// App lowercases any mixed-case URL first, then the old page names redirect to their new path.
const legacyRoutes: RouteObject[] = Object.entries(LEGACY_REDIRECTS).map(([oldPath, to]) => ({
  path: oldPath.toLowerCase(),
  element: <Navigate to={to} replace />,
}));

export const routes: RouteObject[] = [
  {
    path: '/',
    Component: App,
    children: [
      { index: true, Component: FirstScreen },
      {
        Component: AppShell,
        children: [
          { path: ROUTES.home, Component: HomePage },
          { path: ROUTES.signIn, Component: SignInPage },
          { path: ROUTES.about, Component: About },
          { path: ROUTES.account, Component: MyAccount },
          { path: ROUTES.chooseCategory, Component: ChooseCategory },
          { path: ROUTES.feedback, Component: FeedBack },
          { path: ROUTES.game, Component: GameScreen },
          { path: ROUTES.finalResult, Component: FinalPage },
          { path: ROUTES.myResults, Component: MyResults },
          { path: ROUTES.leaderboard, Component: Results },
          { path: ROUTES.settings, Component: Settings },
          // Loaded on demand so players never download the admin code. Access is enforced by Firestore rules.
          { path: ROUTES.admin, lazy: async () => ({ Component: (await import('@/ui/admin/AdminPage')).default }) },
          ...legacyRoutes,
          { path: '*', element: <Navigate to={ROUTES.home} replace /> },
        ],
      },
    ],
  },
];
