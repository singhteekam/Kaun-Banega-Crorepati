import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { ASSETS } from '@/lib/assets';
import { auth } from '@/lib/firebase';
import { ROUTES } from '@/lib/navigation';
import { playSound } from '@/lib/sound';
import { useAuthController } from '@/services/auth_controller';

const SPLASH_MS = 4000;

// The app's first screen ("/"): plays the theme, then opens Home (signed in) or Sign in (guest).
export default function FirstScreen() {
  const navigate = useNavigate();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    playSound('theme', 'theme', useAuthController.getState().isStartupSound);
    setTimeout(() => {
      // The saved session is restored asynchronously on the web: wait for it first.
      void Promise.resolve(auth.authStateReady?.()).then(() => {
        const user = auth.currentUser ?? useAuthController.getState().user;
        void navigate(user != null ? ROUTES.home : ROUTES.signIn, { replace: true });
      });
    }, SPLASH_MS);
  }, [navigate]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-gradient-hero px-6 text-center">
      <div aria-hidden className="absolute -top-24 -left-24 size-72 rounded-full bg-primary/15 blur-3xl" />
      <div aria-hidden className="absolute -right-16 -bottom-24 size-80 rounded-full bg-gold/15 blur-3xl" />
      <motion.img
        src={ASSETS.logo}
        alt="Brain Quiz"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative size-40 rounded-full shadow-lift sm:size-52"
      />
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="relative mt-8 text-4xl font-bold tracking-tight sm:text-5xl"
      >
        Brain Quiz
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.4 }}
        className="relative mt-3 text-muted-foreground"
      >
        16 questions. 4 lifelines. One shot at ₹50 crore.
      </motion.p>
      <div className="relative mt-10 h-1.5 w-48 overflow-hidden rounded-full bg-border" role="progressbar" aria-label="Starting Brain Quiz">
        <motion.div
          className="h-full rounded-full bg-gradient-primary"
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: SPLASH_MS / 1000, ease: 'linear' }}
        />
      </div>
    </main>
  );
}
