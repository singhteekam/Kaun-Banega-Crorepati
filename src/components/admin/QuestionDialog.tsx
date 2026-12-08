import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleHelp } from 'lucide-react';
import { FormDialog } from '@/components/admin/FormDialog';
import { SelectField, TextAreaField, TextField } from '@/components/ui/field';
import {
  EMPTY_QUESTION_FORM,
  OPTION_KEYS,
  OPTION_LETTERS,
  questionFormSchema,
  questionToForm,
  type QuestionForm,
} from '@/lib/question-form';
import { DIFFICULTIES, type Mode, type Question } from '@/lib/types';

const OPTION_CHOICES = OPTION_KEYS.map((key, i) => ({ value: key, label: `Option ${OPTION_LETTERS[i]}` }));

export function QuestionDialog({ open, editing, categoryName, modes, onClose, onSave }: {
  open: boolean;
  editing: Question | null;
  categoryName: string;
  modes: Mode[];
  onClose: () => void;
  onSave: (values: QuestionForm) => Promise<boolean>;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<QuestionForm>({
    resolver: zodResolver(questionFormSchema),
    values: editing ? questionToForm(editing) : EMPTY_QUESTION_FORM,
  });

  return (
    <FormDialog
      open={open}
      icon={<CircleHelp aria-hidden />}
      title={editing ? 'Edit question' : 'New question'}
      description={`In ${categoryName}.`}
      submitLabel={editing ? 'Save changes' : 'Add question'}
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
        if (await onSave(values)) onClose();
      })}
    >
      <TextAreaField label="Question" rows={2} placeholder="Which planet is known as the Red Planet?" error={errors.question?.message} {...register('question')} />
      <div className="grid gap-4 sm:grid-cols-2">
        {OPTION_KEYS.map((key, i) => (
          <TextField
            key={key}
            label={`Option ${OPTION_LETTERS[i]}`}
            placeholder={['Venus', 'Mars', 'Jupiter', 'Mercury'][i]}
            error={errors[`option${key}`]?.message}
            {...register(`option${key}`)}
          />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField label="Correct answer" options={OPTION_CHOICES} error={errors.correct?.message} {...register('correct')} />
        <SelectField label="Wrong option kept by 50:50" options={OPTION_CHOICES} error={errors.keep?.message} {...register('keep')} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Mode"
          options={[{ value: '', label: 'Any mode' }, ...modes.map((m) => ({ value: m.id, label: m.name }))]}
          hint={modes.length === 0 ? 'Create modes in Modes & unlocks to tag questions.' : undefined}
          error={errors.mode?.message}
          {...register('mode')}
        />
        <SelectField
          label="Difficulty"
          options={[{ value: '', label: 'Not rated' }, ...DIFFICULTIES.map((d) => ({ value: d, label: d }))]}
          error={errors.difficulty?.message}
          {...register('difficulty')}
        />
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium">Audience poll (%)</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {OPTION_KEYS.map((key, i) => (
            <TextField
              key={key}
              label={`Option ${OPTION_LETTERS[i]}`}
              type="number"
              inputMode="numeric"
              min={0}
              max={100}
              error={key === '1' ? undefined : errors[`ap${key}`]?.message}
              {...register(`ap${key}`, { valueAsNumber: true })}
            />
          ))}
        </div>
        {errors.ap1?.message ? (
          <p role="alert" className="text-sm text-danger">{errors.ap1.message}</p>
        ) : (
          <p className="text-sm text-muted-foreground">What the audience votes when a player uses the poll lifeline. Must add up to 100.</p>
        )}
      </fieldset>
    </FormDialog>
  );
}
