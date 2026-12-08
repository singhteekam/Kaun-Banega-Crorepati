import type { RouteObject } from 'react-router';
import App from './App';
import About from '@/ui/Home/about';
import MyAccount from '@/ui/Home/account';
import ChooseCategory from '@/ui/Home/choose_category';
import FeedBack from '@/ui/Home/feedback';
import FinalPage from '@/ui/Home/finalPage';
import GameScreen from '@/ui/Home/game_screen';
import MyResults from '@/ui/Home/myResults';
import Results from '@/ui/Home/results';
import SoundSettings from '@/ui/Home/sound_settings';
import HomePage from '@/ui/homepage';
import SignInPage from '@/ui/sign_in_page';
import FirstScreen from '@/ui/splash_screen';

// GetX's Get.to(Page()) names each route "/" + the widget class name.
export const routes: RouteObject[] = [
  {
    path: '/',
    Component: App,
    children: [
      // home: FirstScreen()
      { index: true, Component: FirstScreen },
      { path: 'HomePage', Component: HomePage },
      { path: 'SignInPage', Component: SignInPage },
      { path: 'About', Component: About },
      { path: 'MyAccount', Component: MyAccount },
      { path: 'ChooseCategory', Component: ChooseCategory },
      { path: 'FeedBack', Component: FeedBack },
      // GameScreen(...) reads its question lists from useDBController.
      { path: 'GameScreen', Component: GameScreen },
      // FinalPage(...) arguments travel as router state (see FinalPageState).
      { path: 'FinalPage', Component: FinalPage },
      { path: 'MyResults', Component: MyResults },
      { path: 'Results', Component: Results },
      { path: 'SoundSettings', Component: SoundSettings },
    ],
  },
];
