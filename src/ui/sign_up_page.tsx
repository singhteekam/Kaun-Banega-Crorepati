import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router';
import { OtpVerifyForm } from '@/components/auth/OtpVerifyForm';
import { SignUpDetailsForm } from '@/components/auth/SignUpDetailsForm';
import { Card } from '@/components/ui/card';
import { useEmailSignUp } from '@/hooks/useEmailSignUp';
import { ASSETS } from '@/lib/assets';
import { ROUTES } from '@/lib/navigation';

const STEPS = {
  details: {
    title: 'Create your account',
    description: 'Sign up with your email to save every game and see where you rank.',
  },
  otp: {
    title: 'Check your email',
    description: 'Enter the 6-digit code we sent to finish creating your account.',
  },
};

export default function SignUpPage() {
  const { step, details, cooldown, resending, sendCode, resendCode, verifyCode, changeEmail } = useEmailSignUp();
  const { title, description } = STEPS[step];

  return (
    <div className="flex justify-center">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-md">
        <Card className="overflow-hidden">
          <div className="flex flex-col items-center bg-gradient-hero px-6 pt-10 pb-8 text-center">
            <img src={ASSETS.logo} alt="Brain Quiz" className="size-20 rounded-full shadow-lift" />
            <p className="mt-6 text-xs font-semibold tracking-wider text-primary uppercase">Step {step === 'details' ? 1 : 2} of 2</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
            <p className="mt-2 max-w-xs text-muted-foreground">{description}</p>
          </div>
          <div className="p-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={{ opacity: 0, x: step === 'otp' ? 24 : -24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: step === 'otp' ? -24 : 24 }}
                transition={{ duration: 0.2 }}
              >
                {step === 'otp' && details ? (
                  <OtpVerifyForm
                    email={details.email}
                    cooldown={cooldown}
                    resending={resending}
                    onVerify={verifyCode}
                    onResend={resendCode}
                    onChangeEmail={changeEmail}
                  />
                ) : (
                  <SignUpDetailsForm defaultValues={details} onSubmit={sendCode} />
                )}
              </motion.div>
            </AnimatePresence>
            <Link
              to={ROUTES.signIn}
              className="mx-auto mt-6 flex min-h-11 w-fit items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeft aria-hidden className="size-4" />
              Back to sign in
            </Link>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}
