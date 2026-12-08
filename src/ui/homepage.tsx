import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import AppBar from '@/components/AppBar';
import Drawer from '@/components/Drawer';
import { useAuthController } from '@/services/auth_controller';
import { useDBController } from '@/services/db_controller';
import { showSnackbar } from '@/stores/snackbar';
import { CustomButton } from '@/utils/custom_button';
import { showInstruction } from '@/utils/methods';

const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

// Material icons (Icons.menu, account_box, logout, info, settings, feedback, exit_to_app).
const MENU_ICON = 'M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z';
const ACCOUNT_BOX_ICON =
  'M3 5v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H5c-1.11 0-2 .9-2 2zm12 4c0 1.66-1.34 3-3 3s-3-1.34-3-3 1.34-3 3-3 3 1.34 3 3zm-9 8c0-2 4-3.1 6-3.1s6 1.1 6 3.1v1H6v-1z';
const LOGOUT_ICON =
  'M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z';
const INFO_ICON =
  'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z';
const SETTINGS_ICON =
  'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z';
const FEEDBACK_ICON =
  'M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V6h2v4z';
const EXIT_TO_APP_ICON =
  'M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z';

function MaterialIcon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width={24} height={24} fill="currentColor" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

// GestureDetector > Card (margin 4, radius 4, grey[800], elevation 1) > one-line ListTile
// (56px, 16px side padding, 40px min leading, 16px title gap, 16px title). No ink: GestureDetector has none.
function DrawerTile({ icon, title, onTap }: { icon: string; title: string; onTap: () => void }) {
  return (
    <button type="button" onClick={onTap} className="group block w-full cursor-pointer p-1 text-left focus-visible:outline-none">
      <div className="flex min-h-14 items-center rounded-[4px] bg-[#424242] px-4 text-white shadow-[0_2px_1px_-1px_rgba(0,0,0,0.2),0_1px_1px_0_rgba(0,0,0,0.14),0_1px_3px_0_rgba(0,0,0,0.12)] group-focus-visible:ring-2 group-focus-visible:ring-[var(--color-md-teal)]">
        <span className="flex min-w-10 shrink-0 items-center">
          <MaterialIcon d={icon} />
        </span>
        <span className="min-w-0 flex-1 pl-4 text-[16px] leading-[normal]">{title}</span>
      </div>
    </button>
  );
}

// initState / reinitializeCategory: all categories ("KBC"), reload and shuffle.
function reinitializeCategory() {
  const dbController = useDBController.getState();
  dbController.setCategory('KBC');
  dbController.onInit();
  dbController.shuffle(useDBController.getState().questions);
  useAuthController.getState().onInit();
}

export default function HomePage() {
  const navigate = useNavigate();
  // initUser(): FirebaseAuth.instance.currentUser (null for guests). Read from the store so the web's
  // asynchronously restored session shows up.
  const user = useAuthController((s) => s.user);
  const [isDisable, setIsDisable] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const initialized = useRef(false);

  // initState. Guarded so StrictMode does not fetch twice.
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    reinitializeCategory();
  }, []);

  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const play = () => {
    reinitializeCategory();

    console.log(useDBController.getState().category);
    setIsDisable(true);
    showSnackbar('Category: All Categories', 'Loading questions...');
    // Get.off(GameScreen(...)) needs no context, so like the Dart Timer it still fires after leaving the page.
    // GameScreen reads the question lists from useDBController.
    setTimeout(() => {
      void navigate('/GameScreen', { replace: true });
    }, 3000);
  };

  const signOut = async () => {
    await useAuthController.getState().signOutGoogle();
    console.log(useAuthController.getState().user);
    void navigate('/SignInPage', { replace: true });
    showSnackbar('Hi', 'Signed out successfully');
  };

  const iconButton =
    'flex size-12 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/4 focus-visible:bg-white/12 focus-visible:outline-none active:bg-white/16';

  return (
    <div className="flex min-h-dvh flex-col bg-[#303030] text-white">
      <AppBar
        title="Brain Quiz"
        centerTitle
        leading={
          <button
            type="button"
            aria-label="Open navigation menu"
            title="Open navigation menu"
            className={iconButton}
            onClick={() => setDrawerOpen(true)}
          >
            <MaterialIcon d={MENU_ICON} />
          </button>
        }
      />

      <Drawer open={drawerOpen} onClose={closeDrawer} label="Navigation menu">
        {/* UserAccountsDrawerHeader: DrawerHeader (161px incl. 1px white12 divider, primaryColor grey[900],
            margin-bottom 8, padding top/start 16), 72px avatar, 56px account details. */}
        <div
          role="group"
          aria-label="Signed in"
          className="mb-2 flex h-[161px] flex-col border-b border-white/12 bg-[#212121] pt-4 pl-4"
        >
          <div className="flex-1 pr-4">
            {/* Colors.grey (non-iOS platform) behind the NetworkImage. */}
            <img
              src={user == null ? 'https://www.computerhope.com/jargon/g/guest-user.jpg' : String(user.photoURL)}
              alt=""
              referrerPolicy="no-referrer"
              className="block size-[72px] rounded-full bg-[#9E9E9E] object-cover"
            />
          </div>
          <div className="flex h-14 flex-col justify-center pr-4">
            <div className="relative">
              {user == null ? (
                <p className="absolute inset-x-0 bottom-full truncate py-0.5 text-[14px] leading-[normal] font-medium">
                  Guest user
                </p>
              ) : (
                <p className="absolute inset-x-0 bottom-full truncate py-0.5 text-[18.2px] leading-[normal] font-medium">
                  {String(user.displayName)}
                </p>
              )}
              <p className="min-h-[1lh] truncate text-[14px] leading-[normal]">
                {user == null ? '' : String(user.email)}
              </p>
            </div>
          </div>
        </div>

        <DrawerTile icon={ACCOUNT_BOX_ICON} title="Account" onTap={() => void navigate('/MyAccount')} />
        <DrawerTile icon={LOGOUT_ICON} title="Sign Out" onTap={() => void signOut()} />
        <DrawerTile icon={INFO_ICON} title="About" onTap={() => void navigate('/About')} />
        <DrawerTile icon={SETTINGS_ICON} title="Sound Settings" onTap={() => void navigate('/SoundSettings')} />
        <DrawerTile icon={FEEDBACK_ICON} title="Feedback" onTap={() => void navigate('/FeedBack')} />
        {/* exit(0): browsers only let a script close a window it opened itself. */}
        <DrawerTile icon={EXIT_TO_APP_ICON} title="Exit" onTap={() => window.close()} />
      </Drawer>

      {/* Center > SingleChildScrollView > Column(mainAxisAlignment: center) */}
      <div className="flex flex-1">
        <div className="m-auto flex w-full flex-col items-center text-[14px] leading-[normal]">
          <div className="h-[10px]" />
          <div className="size-[50vw]">
            <img src={asset('assets/BRAINQUIZ.png')} alt="Brain Quiz" className="block size-full rounded-full object-fill" />
          </div>

          <div className="h-[15px]" />

          {user != null ? (
            <p className="text-[18.2px] font-bold text-white">{'Hi, ' + String(user.displayName)}</p>
          ) : (
            <p className="text-[18.2px] font-bold text-white">Guest user</p>
          )}

          <div className="h-5" />

          <CustomButton text="Play" callback={isDisable ? undefined : play} />
          <CustomButton text="Categories" callback={isDisable ? undefined : () => void navigate('/ChooseCategory')} />
          <CustomButton text="Instructions" callback={() => void showInstruction()} />
          <CustomButton text="My Results" callback={() => void navigate('/MyResults')} />
          <CustomButton text="All Results" callback={() => void navigate('/Results')} />

          <div className="flex max-w-full flex-col items-center p-3">
            <p className="font-bold">Note:</p>
            <p>• This game is only for entertainment purpose. We do not promise to give real money.</p>
            <p>• Good internet connection is required for better performance.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
