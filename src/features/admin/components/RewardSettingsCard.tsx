import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Coins, Save } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TextField } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state';
import { useAdminResource } from '@/hooks/useAdminResource';
import { fetchRewardSettings, saveRewardSettings } from '@/lib/admin-api';
import { formatCoins } from '@/lib/admin-stats';
import { DEFAULT_REWARD_SETTINGS } from '@/lib/types';

const whole = (max: number) => z.number({ error: 'Enter a number' }).int('Use a whole number').min(0, 'Use 0 or more').max(max, `At most ${formatCoins(max)}`);

const rewardFormSchema = z.object({
  coinsPerGame: whole(1000),
  coinsPerCorrectAnswer: whole(500),
  redeemThreshold: whole(1_000_000).min(1, 'Players need at least 1 coin to redeem'),
});
type RewardForm = z.infer<typeof rewardFormSchema>;

/** An example game, so admins see what their numbers mean. */
const EXAMPLE_ANSWERS = 8;

export function RewardSettingsCard() {
  const settings = useAdminResource(fetchRewardSettings, [], 'Could not load the reward settings');
  const { register, handleSubmit, control, formState: { errors, isSubmitting, isDirty } } = useForm<RewardForm>({
    resolver: zodResolver(rewardFormSchema),
    values: settings.data ?? DEFAULT_REWARD_SETTINGS,
  });
  const [perGame, perAnswer, threshold] = useWatch({ control, name: ['coinsPerGame', 'coinsPerCorrectAnswer', 'redeemThreshold'] });
  const exampleCoins = (Number(perGame) || 0) + EXAMPLE_ANSWERS * (Number(perAnswer) || 0);
  const gamesToRedeem = exampleCoins > 0 ? Math.ceil((Number(threshold) || 0) / exampleCoins) : null;

  if (settings.loading && !settings.data) return <Skeleton className="h-80 rounded-2xl" />;
  if (settings.error) return <ErrorState title="Reward settings didn’t load" message={settings.error} onRetry={settings.reload} />;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Coin values</CardTitle>
        <CardDescription>Coins are added automatically when a signed-in player finishes a game.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          className="flex flex-col gap-5"
          onSubmit={handleSubmit((values) =>
            settings.mutate(
              () => saveRewardSettings(values),
              'Reward settings saved',
              'Could not save the reward settings',
              `${values.coinsPerGame} per game · ${values.coinsPerCorrectAnswer} per answer · redeem at ${values.redeemThreshold}`
            )
          )}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Coins per game" type="number" inputMode="numeric" hint="For finishing any game." error={errors.coinsPerGame?.message} {...register('coinsPerGame', { valueAsNumber: true })} />
            <TextField label="Coins per correct answer" type="number" inputMode="numeric" hint="For each question cleared." error={errors.coinsPerCorrectAnswer?.message} {...register('coinsPerCorrectAnswer', { valueAsNumber: true })} />
            <TextField label="Redeem threshold" type="number" inputMode="numeric" hint="Coins needed to ask for a payout." error={errors.redeemThreshold?.message} {...register('redeemThreshold', { valueAsNumber: true })} />
          </div>
          <p className="flex items-start gap-3 rounded-xl bg-gold-soft/60 p-4 text-sm">
            <Coins aria-hidden className="mt-0.5 size-4 shrink-0 text-gold" />
            <span>
              A player who answers {EXAMPLE_ANSWERS} questions earns <strong className="tabular-nums">{formatCoins(exampleCoins)} coins</strong>
              {gamesToRedeem != null && <>, so they can redeem after about <strong className="tabular-nums">{gamesToRedeem}</strong> {gamesToRedeem === 1 ? 'game' : 'games'} like that</>}.
            </span>
          </p>
          <div className="flex justify-end">
            <Button type="submit" loading={isSubmitting} disabled={!isDirty} className="w-full sm:w-auto">
              {!isSubmitting && <Save aria-hidden />}
              Save coin values
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
