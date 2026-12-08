import { Navigate, type RouteObject } from 'react-router';
import App from './App';
import AppShell from '@/components/layout/AppShell';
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

// Page paths keep the original GetX names ("/" + widget class name) so old links keep working.
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: App,
    children: [
      { index: true, Component: FirstScreen },
      {
        Component: AppShell,
        children: [
          { path: 'HomePage', Component: HomePage },
          { path: 'SignInPage', Component: SignInPage },
          { path: 'About', Component: About },
          { path: 'MyAccount', Component: MyAccount },
          { path: 'ChooseCategory', Component: ChooseCategory },
          { path: 'FeedBack', Component: FeedBack },
          { path: 'GameScreen', Component: GameScreen },
          { path: 'FinalPage', Component: FinalPage },
          { path: 'MyResults', Component: MyResults },
          { path: 'Results', Component: Results },
          { path: 'Settings', Component: Settings },
          { path: 'SoundSettings', element: <Navigate to="/Settings" replace /> },
          // Loaded on demand so players never download the admin code. Access is enforced by Firestore rules.
          { path: 'admin', lazy: async () => ({ Component: (await import('@/ui/admin/AdminPage')).default }) },
          { path: '*', element: <Navigate to="/HomePage" replace /> },
        ],
      },
    ],
  },
];
