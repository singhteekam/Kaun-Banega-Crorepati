import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Gift } from 'lucide-react';
import { z } from 'zod';
import { FormDialog } from '@/components/admin/FormDialog';
import { SelectField, TextField } from '@/components/ui/field';
import { formatCoins } from '@/lib/admin-stats';
import { REWARD_OPTIONS } from '@/lib/types';

const redeemSchema = (min: number, max: number) =>
  z.object({
    coins: z
      .number({ error: 'Enter a number of coins' })
      .int('Use a whole number')
      .min(min, `You can request ${formatCoins(min)} coins or more`)
      .max(max, `You have ${formatCoins(max)} coins`),
    reward: z.enum(REWARD_OPTIONS, { error: 'Pick how you want to receive it' }),
  });
type RedeemForm = z.infer<ReturnType<typeof redeemSchema>>;

/** Lets a player ask for a payout of between the redeem threshold and their whole balance. */
export function RedeemDialog({ open, balance, threshold, email, onClose, onRequest }: {
  open: boolean;
  balance: number;
  threshold: number;
  email: string;
  onClose: () => void;
  onRequest: (values: RedeemForm) => Promise<boolean>;
}) {
  const schema = useMemo(() => redeemSchema(threshold, balance), [threshold, balance]);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RedeemForm>({
    resolver: zodResolver(schema),
    values: { coins: balance, reward: REWARD_OPTIONS[0] },
  });

  return (
    <FormDialog
      open={open}
      icon={<Gift aria-hidden />}
      title="Request a payout"
      description={`An admin reviews every request. Once it’s approved, the coins leave your balance and we contact you at ${email}.`}
      submitLabel="Send request"
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
        if (await onRequest(values)) onClose();
      })}
    >
      <TextField
        label="Coins to redeem"
        type="number"
        inputMode="numeric"
        hint={`Between ${formatCoins(threshold)} and ${formatCoins(balance)}.`}
        error={errors.coins?.message}
        {...register('coins', { valueAsNumber: true })}
      />
      <SelectField
        label="Receive it as"
        options={REWARD_OPTIONS.map((r) => ({ value: r, label: r }))}
        error={errors.reward?.message}
        {...register('reward')}
      />
    </FormDialog>
  );
}
