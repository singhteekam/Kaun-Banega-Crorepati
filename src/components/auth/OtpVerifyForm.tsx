import { zodResolver } from '@hookform/resolvers/zod';
import { PencilLine, RotateCw, ShieldCheck } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { OtpInput } from '@/components/auth/OtpInput';
import { Button } from '@/components/ui/button';
import { otpSchema, type OtpForm } from '@/lib/signup';

interface OtpVerifyFormProps {
  email: string;
  cooldown: number;
  resending: boolean;
  onVerify: (otp: string) => Promise<boolean>;
  onResend: () => Promise<void>;
  onChangeEmail: () => void;
}

/** Step 2 of email sign up: the 6-digit code, "Verify & Create Account" and "Resend OTP". */
export function OtpVerifyForm({ email, cooldown, resending, onVerify, onResend, onChangeEmail }: OtpVerifyFormProps) {
  const {
    control,
    handleSubmit,
    reset,
    setFocus,
    formState: { isSubmitting },
  } = useForm<OtpForm>({ resolver: zodResolver(otpSchema), defaultValues: { otp: '' }, reValidateMode: 'onSubmit' });

  const verify = async ({ otp }: OtpForm) => {
    if (await onVerify(otp)) return;
    reset({ otp: '' });
    setFocus('otp');
  };

  return (
    <form noValidate onSubmit={handleSubmit(verify)} className="flex flex-col gap-5">
      <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
        Code sent to <span className="font-semibold break-all text-foreground">{email}</span>. It expires in 10 minutes.
      </p>
      <Controller
        name="otp"
        control={control}
        render={({ field, fieldState }) => (
          <OtpInput
            label="6-digit code"
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            inputRef={field.ref}
            error={fieldState.error?.message}
            disabled={isSubmitting}
          />
        )}
      />
      <Button type="submit" size="lg" block loading={isSubmitting} className="mt-1">
        {!isSubmitting && <ShieldCheck aria-hidden />}
        Verify & Create Account
      </Button>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="outline" loading={resending} disabled={cooldown > 0 || isSubmitting} onClick={() => void onResend()}>
          {!resending && <RotateCw aria-hidden />}
          Resend OTP
          {cooldown > 0 && (
            <>
              <span aria-hidden className="font-normal text-muted-foreground tabular-nums">
                0:{String(cooldown).padStart(2, '0')}
              </span>
              <span className="sr-only">available in {cooldown} seconds</span>
            </>
          )}
        </Button>
        <Button variant="secondary" disabled={isSubmitting} onClick={onChangeEmail}>
          <PencilLine aria-hidden />
          Change email
        </Button>
      </div>
    </form>
  );
}
