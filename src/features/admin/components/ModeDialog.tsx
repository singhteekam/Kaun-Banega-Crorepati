import { useFieldArray, useForm, useWatch, type Control, type UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Layers, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { FormDialog } from '@/components/admin/FormDialog';
import { Button } from '@/components/ui/button';
import { CheckboxField, SelectField, TextAreaField, TextField } from '@/components/ui/field';
import { UNLOCK_LABELS } from '@/lib/modes';
import { MODE_DIFFICULTIES, UNLOCK_TYPES, type Mode } from '@/lib/types';

const MAX_LEVELS = 10;
const whole = (min: number, max: number, unit: string) =>
  z.number({ error: 'Enter a number' }).int('Use a whole number').min(min, `At least ${min}${unit}`).max(max, `At most ${max}${unit}`);

const unlockShape = {
  unlockType: z.enum(UNLOCK_TYPES),
  unlockValue: z.number({ error: 'Enter a number' }).int('Use a whole number').min(0, 'Use 0 or more').max(500_000_000, 'That’s too high'),
};
const NEEDS_VALUE = 'Enter how many';

const modeFormSchema = z
  .object({
    name: z.string().trim().min(3, 'Give the mode a name').max(40, 'Keep it under 40 characters'),
    description: z.string().trim().max(160, 'Keep it under 160 characters'),
    difficulty: z.enum(MODE_DIFFICULTIES),
    questionsPerLevel: whole(5, 16, ' questions'),
    secondsPerQuestion: whole(10, 120, ' seconds'),
    order: whole(1, 99, ''),
    active: z.boolean(),
    ...unlockShape,
    levels: z
      .array(z.object({ name: z.string().trim().min(2, 'Name this level').max(30, 'Keep it under 30 characters'), ...unlockShape }))
      .min(1, 'Add at least one level')
      .max(MAX_LEVELS, `Up to ${MAX_LEVELS} levels`),
  })
  .superRefine((mode, ctx) => {
    if (mode.unlockType !== 'free' && mode.unlockValue < 1) ctx.addIssue({ code: 'custom', path: ['unlockValue'], message: NEEDS_VALUE });
    mode.levels.forEach((level, i) => {
      if (level.unlockType !== 'free' && level.unlockValue < 1) ctx.addIssue({ code: 'custom', path: ['levels', i, 'unlockValue'], message: NEEDS_VALUE });
    });
  });
type ModeForm = z.infer<typeof modeFormSchema>;

const EMPTY_MODE: ModeForm = {
  name: '',
  description: '',
  difficulty: 'Mixed',
  questionsPerLevel: 16,
  secondsPerQuestion: 30,
  unlockType: 'free',
  unlockValue: 0,
  levels: [{ name: 'Level 1', unlockType: 'free', unlockValue: 0 }],
  order: 1,
  active: true,
};

const UNLOCK_OPTIONS = UNLOCK_TYPES.map((t) => ({ value: t, label: UNLOCK_LABELS[t] }));
const VALUE_LABELS = { free: '', gamesPlayed: 'Games played', coins: 'Coins', bestPrize: 'Prize won (₹)' } as const;

/** The "Unlocks" select and, unless the rule is "Open to everyone", how many games / coins / rupees it needs. */
function UnlockFields({ index, control, register, errors }: {
  /** The level's index, or undefined for the mode's own rule. */
  index?: number;
  control: Control<ModeForm>;
  register: UseFormRegister<ModeForm>;
  errors?: { unlockType?: { message?: string }; unlockValue?: { message?: string } };
}) {
  const typeName = index === undefined ? 'unlockType' : (`levels.${index}.unlockType` as const);
  const valueName = index === undefined ? 'unlockValue' : (`levels.${index}.unlockValue` as const);
  const type = useWatch({ control, name: typeName });
  return (
    <>
      <SelectField label="Unlocks" options={UNLOCK_OPTIONS} error={errors?.unlockType?.message} {...register(typeName)} />
      {type === 'free' ? (
        <p className="flex min-h-11 items-center rounded-xl border border-dashed border-border px-3.5 text-sm text-muted-foreground sm:mt-6">No requirement</p>
      ) : (
        <TextField label={VALUE_LABELS[type]} type="number" inputMode="numeric" min={1} error={errors?.unlockValue?.message} {...register(valueName, { valueAsNumber: true })} />
      )}
    </>
  );
}

export function ModeDialog({ open, editing, nextOrder, onClose, onSave }: {
  open: boolean;
  editing: Mode | null;
  nextOrder: number;
  onClose: () => void;
  onSave: (values: Omit<Mode, 'id'>) => Promise<boolean>;
}) {
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<ModeForm>({
    resolver: zodResolver(modeFormSchema),
    values: editing ? { ...editing } : { ...EMPTY_MODE, order: nextOrder },
  });
  const levels = useFieldArray({ control, name: 'levels' });
  const levelsError = errors.levels?.root?.message ?? errors.levels?.message;

  return (
    <FormDialog
      open={open}
      icon={<Layers aria-hidden />}
      title={editing ? `Edit ${editing.name}` : 'New mode'}
      description="A way to play: how many questions, how fast, and what players must do to open it."
      submitLabel={editing ? 'Save changes' : 'Create mode'}
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
        const freeIsZero = <T extends { unlockType: string; unlockValue: number }>(r: T) => ({ ...r, unlockValue: r.unlockType === 'free' ? 0 : r.unlockValue });
        if (await onSave({ ...freeIsZero(values), levels: values.levels.map(freeIsZero) })) onClose();
      })}
    >
      <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
        <TextField label="Name" placeholder="Quick Fire" error={errors.name?.message} {...register('name')} />
        <TextField label="Order" type="number" inputMode="numeric" error={errors.order?.message} {...register('order', { valueAsNumber: true })} />
      </div>
      <TextAreaField label="Description" rows={2} placeholder="Ten easy questions against a short clock." error={errors.description?.message} {...register('description')} />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField label="Difficulty" options={MODE_DIFFICULTIES.map((d) => ({ value: d, label: d }))} {...register('difficulty')} />
        <TextField label="Questions per level" type="number" inputMode="numeric" error={errors.questionsPerLevel?.message} {...register('questionsPerLevel', { valueAsNumber: true })} />
        <TextField label="Seconds per question" type="number" inputMode="numeric" error={errors.secondsPerQuestion?.message} {...register('secondsPerQuestion', { valueAsNumber: true })} />
      </div>
      <fieldset className="grid gap-4 rounded-2xl border border-border p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold">Who can play this mode</legend>
        <UnlockFields control={control} register={register} errors={errors} />
      </fieldset>
      <fieldset className="flex flex-col gap-3 rounded-2xl border border-border p-4">
        <legend className="px-1 text-sm font-semibold">Levels</legend>
        {levels.fields.map((field, i) => (
          <div key={field.id} className="grid items-start gap-3 rounded-xl bg-muted/40 p-3 sm:grid-cols-[1fr_1fr_8rem_auto]">
            <TextField label={`Level ${i + 1}`} placeholder="Hot seat" error={errors.levels?.[i]?.name?.message} {...register(`levels.${i}.name`)} />
            <UnlockFields index={i} control={control} register={register} errors={errors.levels?.[i]} />
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove level ${i + 1}`}
              title="Remove level"
              disabled={levels.fields.length === 1}
              onClick={() => levels.remove(i)}
              className="justify-self-end text-danger hover:bg-danger-soft sm:mt-6"
            >
              <Trash2 aria-hidden />
            </Button>
          </div>
        ))}
        {levelsError && <p role="alert" className="text-sm text-danger">{levelsError}</p>}
        <Button
          variant="secondary"
          className="self-start"
          disabled={levels.fields.length >= MAX_LEVELS}
          onClick={() => levels.append({ name: `Level ${levels.fields.length + 1}`, unlockType: 'gamesPlayed', unlockValue: 3 })}
        >
          <Plus aria-hidden />
          Add level
        </Button>
      </fieldset>
      <CheckboxField label="Active" hint="Inactive modes stay saved but are hidden from players." {...register('active')} />
    </FormDialog>
  );
}
