import { motion } from 'motion/react';
import { Gamepad2, Mail, ShieldCheck, Trophy, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GoogleLogo } from '@/components/ui/google-logo';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import { ASSETS } from '@/lib/assets';
import { ROUTES } from '@/lib/navigation';
import { showSnackbar } from '@/stores/snackbar';

const PERKS = [
  { icon: Trophy, text: 'Climb the leaderboard and keep your best score' },
  { icon: Zap, text: 'Build a daily streak and unlock achievements' },
  { icon: ShieldCheck, text: 'Only your name and photo are shown to others' },
];

export default function SignInPage() {
  const navigate = useNavigate();
  const { busy, signIn } = useGoogleSignIn((user) => {
    void navigate(ROUTES.home, { replace: true });
    showSnackbar(`Hi, ${user.displayName ?? 'player'}`, `Signed in as ${user.email ?? ''}`, { variant: 'success' });
  });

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
            <p className="flex flex-wrap items-center justify-center gap-x-1 text-sm text-muted-foreground">
              New here?
              <Link
                to={ROUTES.signUp}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 font-semibold text-primary underline-offset-4 transition-colors duration-150 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Mail aria-hidden className="size-4" />
                Sign up with email
              </Link>
            </p>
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
