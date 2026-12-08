import { useState } from 'react';
import { motion } from 'motion/react';
import { Gamepad2, ShieldCheck, Trophy, Zap } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ASSETS } from '@/lib/assets';
import { ROUTES } from '@/lib/navigation';
import { useAuthController } from '@/services/auth_controller';
import { useDBController } from '@/services/db_controller';
import { showSnackbar } from '@/stores/snackbar';

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

const PERKS = [
  { icon: Trophy, text: 'Climb the leaderboard and keep your best score' },
  { icon: Zap, text: 'Build a daily streak and unlock achievements' },
  { icon: ShieldCheck, text: 'Only your name and photo are shown to others' },
];

export default function SignInPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    setBusy(true);
    try {
      const result = await useAuthController.getState().signInWithGoogle();
      if (result == null) return;
      void navigate(ROUTES.home, { replace: true });
      showSnackbar(`Hi, ${result.displayName ?? 'player'}`, `Signed in as ${result.email ?? ''}`, { variant: 'success' });
      await useDBController.getState().saveNewUserToDB();
    } catch {
      showSnackbar('Profile not saved', 'You are signed in, but we could not update your profile. It will retry next time.', {
        variant: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex justify-center">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-md">
        <Card className="overflow-hidden">
          <div className="flex flex-col items-center bg-gradient-hero px-6 pt-10 pb-8 text-center">
            <img src={ASSETS.logo} alt="Brain Quiz" className="size-24 rounded-full shadow-lift" />
            <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">Sign in to keep your winnings</h1>
            <p className="mt-2 max-w-xs text-muted-foreground">Save every game, see where you rank and pick up where you left off.</p>
          </div>
          <div className="flex flex-col gap-3 p-6">
            <Button variant="outline" size="lg" block loading={busy} onClick={() => void signIn()}>
              {!busy && <GoogleLogo />}
              Sign in with Google
            </Button>
            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground uppercase">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button variant="secondary" size="lg" block onClick={() => void navigate(ROUTES.home, { replace: true })}>
              <Gamepad2 aria-hidden />
              Play as Guest
            </Button>
            <ul className="mt-4 flex flex-col gap-3">
              {PERKS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Icon aria-hidden className="size-4 shrink-0 text-primary" />
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
