import { motion } from 'motion/react';
import { ArrowLeft, KeyRound, RefreshCw, ShieldCheck, UserCog } from 'lucide-react';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { GoogleLogo } from '@/components/ui/google-logo';
import { useGoogleSignIn } from '@/hooks/useGoogleSignIn';
import { ROUTES } from '@/lib/navigation';

const ACCESS_STEPS = [
  { icon: KeyRound, title: 'First admin', text: 'The project owner runs npm run grant-admin in the functions folder with their e-mail (see the README).' },
  { icon: UserCog, title: 'More admins', text: 'An admin opens Admin → Users, picks a player who has signed in once and sets their role to Admin.' },
  { icon: RefreshCw, title: 'Just got the role?', text: 'Reload this page or sign in again so your account picks up the new role.' },
];

/** /admin while signed out: Google sign-in plus how admin access is granted. */
export function AdminSignIn() {
  const { busy, signIn } = useGoogleSignIn();

  return (
    <div className="flex justify-center">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-md">
        <Card className="overflow-hidden">
          <div className="flex flex-col items-center bg-gradient-hero px-6 pt-10 pb-8 text-center">
            <span className="grid size-16 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-lift">
              <ShieldCheck aria-hidden className="size-8" />
            </span>
            <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">Sign in to the admin panel</h1>
            <p className="mt-2 max-w-xs text-muted-foreground">Use the Google account that has the admin role. Other accounts go back to the home page.</p>
          </div>
          <div className="flex flex-col gap-3 p-6">
            <Button variant="outline" size="lg" block loading={busy} onClick={() => void signIn()}>
              {!busy && <GoogleLogo />}
              Sign in with Google
            </Button>
            <ButtonLink to={ROUTES.home} variant="outline" size="lg" block>
              <ArrowLeft aria-hidden />
              Back to home
            </ButtonLink>
            <h2 className="mt-4 text-sm font-semibold">How admin access works</h2>
            <ul className="flex flex-col gap-4">
              {ACCESS_STEPS.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary-soft-foreground">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-sm text-muted-foreground">{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
