import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trophy } from 'lucide-react';
import { z } from 'zod';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { FormDialog } from '@/components/admin/FormDialog';
import { Button } from '@/components/ui/button';
import { SelectField, TextField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { deleteScore, listScores, saveScore } from '@/lib/admin-api';
import { fetchCategories } from '@/lib/api';
import { ALL_CATEGORIES_ID, categoryLabel } from '@/lib/categories';
import { formatPrize, formatRupees } from '@/lib/stats';
import type { GameResult } from '@/lib/types';
import { amount as PRIZES } from '@/utils/data';

const TOP_PRIZE = PRIZES[PRIZES.length - 1];

const scoreFormSchema = z.object({
  Name: z.string().trim().min(2, 'Enter the player’s name').max(60, 'Keep it under 60 characters'),
  Email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid e-mail address')),
  Amount: z.number({ error: 'Enter an amount' }).int('Use a whole number').min(0, 'Use 0 or more').max(TOP_PRIZE, `The top prize is ${formatPrize(TOP_PRIZE)}`),
  Category: z.string().min(1, 'Pick a category'),
});
type ScoreForm = z.infer<typeof scoreFormSchema>;

export function ScoresTab() {
  const scores = useAdminResource(
    async () => {
      const [list, categories] = await Promise.all([listScores(), fetchCategories()]);
      return { list, categories };
    },
    [],
    'Could not load scores'
  );
  const categories = scores.data?.categories ?? [];
  const [dialog, setDialog] = useState<{ editing: GameResult | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const editing = dialog?.editing ?? null;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ScoreForm>({
    resolver: zodResolver(scoreFormSchema),
    values: {
      Name: editing?.Name ?? '',
      Email: editing?.Email ?? '',
      Amount: editing?.Amount ?? 10_000,
      Category: editing?.Category ?? ALL_CATEGORIES_ID,
    },
  });

  const save = handleSubmit(async (values) => {
    const ok = await scores.mutate(() => saveScore(values, editing ?? undefined), editing ? 'Score updated' : 'Score added', 'Could not save the score');
    if (ok) setDialog(null);
  });

  return (
    <>
      <AdminTable
        noun="scores"
        items={scores.data?.list}
        loading={scores.loading}
        error={scores.error}
        onRetry={scores.reload}
        getKey={(r) => r.id}
        getSearchText={(r) => `${r.Name ?? ''} ${r.Email ?? ''} ${categoryLabel(r.Category, categories)} ${r.Date}`}
        toolbar={<Button onClick={() => setDialog({ editing: null })}><Plus aria-hidden />New score</Button>}
        empty={{ icon: <Trophy aria-hidden />, title: 'No games played yet', description: 'Every finished game by a signed-in player shows up here and on the leaderboard.' }}
        columns={[
          {
            header: 'Player',
            cell: (r) => (
              <span className="block min-w-0">
                <span className="block font-medium">{r.Name ?? 'Player'}</span>
                <span className="block truncate text-muted-foreground">{r.Email ?? 'No e-mail'}</span>
              </span>
            ),
          },
          { header: 'Category', cell: (r) => categoryLabel(r.Category, categories) },
          { header: 'Played', cell: (r) => `${r.Date} ${r.Time}`, className: 'whitespace-nowrap text-muted-foreground' },
          { header: 'Won', cell: (r) => <span className="font-semibold tabular-nums">{formatRupees(r.Amount)}</span>, className: 'text-right' },
        ]}
        rowActions={(r) => (
          <EditDeleteActions
            label={`${r.Name ?? 'Player'}’s score`}
            onEdit={() => setDialog({ editing: r })}
            onDelete={() =>
              setPendingDelete({
                what: `${r.Name ?? 'this player'}’s ${formatRupees(r.Amount)} game`,
                consequence: 'It is removed from the leaderboard and from the player’s results and stats.',
                run: async () => { await scores.mutate(() => deleteScore(r.id), 'Score deleted', 'Could not delete the score'); },
              })
            }
          />
        )}
      />
      <FormDialog
        open={dialog != null}
        icon={<Trophy aria-hidden />}
        title={editing ? 'Edit score' : 'New score'}
        description="Use this to correct a result or record a game played offline at an event."
        submitLabel={editing ? 'Save changes' : 'Add score'}
        submitting={isSubmitting}
        onClose={() => setDialog(null)}
        onSubmit={save}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Player name" placeholder="Arjun Mehta" error={errors.Name?.message} {...register('Name')} />
          <TextField label="Player e-mail" type="email" placeholder="arjun.mehta@gmail.com" error={errors.Email?.message} {...register('Email')} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Amount won (₹)" type="number" inputMode="numeric" min={0} step={1000} error={errors.Amount?.message} {...register('Amount', { valueAsNumber: true })} />
          <SelectField
            label="Category"
            options={[{ value: ALL_CATEGORIES_ID, label: 'All categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
            error={errors.Category?.message}
            {...register('Category')}
          />
        </div>
      </FormDialog>
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
