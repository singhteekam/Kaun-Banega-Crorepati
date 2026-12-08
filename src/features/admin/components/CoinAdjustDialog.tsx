import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Coins } from 'lucide-react';
import { z } from 'zod';
import { FormDialog } from '@/components/admin/FormDialog';
import { TextField } from '@/components/ui/field';
import { formatCoins } from '@/lib/admin-stats';
import type { UserProfile } from '@/lib/types';

const coinFormSchema = (balance: number) =>
  z.object({
    change: z
      .number({ error: 'Enter a whole number, e.g. 100 or -50' })
      .int('Use a whole number')
      .refine((n) => n !== 0, 'Enter an amount other than 0')
      .refine((n) => n <= 100_000, 'Add at most 1,00,000 coins at a time')
      .refine((n) => balance + n >= 0, `They have ${formatCoins(balance)} coins, so remove at most that many`),
    reason: z.string().trim().min(3, 'Say why, e.g. “Bonus for winning the Diwali quiz night”').max(120, 'Keep it under 120 characters'),
  });
export type CoinForm = z.infer<ReturnType<typeof coinFormSchema>>;

/** Add or remove coins with a reason; the reason goes into the activity log. */
export function CoinAdjustDialog({ user, onClose, onSave }: {
  user: UserProfile | null;
  onClose: () => void;
  onSave: (user: UserProfile, values: CoinForm) => Promise<boolean>;
}) {
  const balance = user?.Coins ?? 0;
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<CoinForm>({
    resolver: zodResolver(coinFormSchema(balance)),
    values: { change: 100, reason: '' },
  });
  const change = useWatch({ control, name: 'change' });
  const after = balance + (Number.isFinite(change) ? change : 0);

  return (
    <FormDialog
      open={user != null}
      icon={<Coins aria-hidden />}
      title="Adjust coins"
      description={user ? `${user.Name ?? user.Email} has ${formatCoins(balance)} coins right now.` : undefined}
      submitLabel="Update balance"
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
        if (user && (await onSave(user, values))) onClose();
      })}
    >
      <TextField
        label="Change"
        type="number"
        inputMode="numeric"
        step={10}
        hint={`Use a minus sign to remove coins. New balance: ${formatCoins(Math.max(0, after))} coins.`}
        error={errors.change?.message}
        {...register('change', { valueAsNumber: true })}
      />
      <TextField label="Reason" placeholder="Bonus for winning the Diwali quiz night" error={errors.reason?.message} {...register('reason')} />
    </FormDialog>
  );
}
