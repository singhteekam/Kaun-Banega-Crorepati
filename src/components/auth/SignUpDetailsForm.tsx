import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useForm, type FieldErrors } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { INVALID_EMAIL_MESSAGE, MIN_PASSWORD_LENGTH, signUpDetailsSchema, type SignUpDetails } from '@/lib/signup';
import { showSnackbar } from '@/stores/snackbar';

interface SignUpDetailsFormProps {
  defaultValues: SignUpDetails | null;
  onSubmit: (values: SignUpDetails) => Promise<void>;
}

const showInvalidEmail = (errors: FieldErrors<SignUpDetails>) => {
  if (errors.email) {
    showSnackbar(INVALID_EMAIL_MESSAGE, 'Check the address and try again, for example name@example.com.', { variant: 'error' });
  }
};

/** Step 1 of email sign up: email and password, then "Send OTP". */
export function SignUpDetailsForm({ defaultValues, onSubmit }: SignUpDetailsFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpDetails>({
    resolver: zodResolver(signUpDetailsSchema),
    defaultValues: defaultValues ?? { email: '', password: '', confirmPassword: '' },
    reValidateMode: 'onSubmit',
  });

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit, showInvalidEmail)} className="flex flex-col gap-5">
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        placeholder="Choose a password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters`}
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        placeholder="Type it again"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />
      <Button type="submit" size="lg" block loading={isSubmitting} className="mt-1">
        {!isSubmitting && <Send aria-hidden />}
        Send OTP
      </Button>
    </form>
  );
}
