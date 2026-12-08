import { useId, useState, type ChangeEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleCheck, FileUp, Sparkles, TriangleAlert, Upload } from 'lucide-react';
import { z } from 'zod';
import { FormDialog } from '@/components/admin/FormDialog';
import { buttonVariants, Button } from '@/components/ui/button';
import { CheckboxField, TextAreaField } from '@/components/ui/field';
import { IMPORT_CSV_HEADER, parseQuestionImport } from '@/lib/question-import';
import { starterQuestionsFor } from '@/lib/starter-questions';
import type { Mode, QuestionDoc } from '@/lib/types';

const MAX_FILE_BYTES = 2_000_000;
const SHOWN_ERRORS = 5;

const importFormSchema = z.object({
  text: z.string().trim().min(1, 'Paste questions, choose a file or load the starter questions'),
  replaceExisting: z.boolean(),
});
type ImportForm = z.infer<typeof importFormSchema>;
const EMPTY_IMPORT: ImportForm = { text: '', replaceExisting: false };

const PLACEHOLDER = `${IMPORT_CSV_HEADER.join(',')}
Which planet is known as the Red Planet?,Venus,Mars,Jupiter,Mercury,Mars,Easy,`;

export function ImportQuestionsDialog({ open, collectionId, categoryName, existingCount, modes, onClose, onImport }: {
  open: boolean;
  collectionId: string;
  categoryName: string;
  existingCount: number;
  modes: Mode[];
  onClose: () => void;
  /** Resolves to true when the dialog can close (the import ran, or moved on to its confirmation). */
  onImport: (questions: QuestionDoc[], replaceExisting: boolean) => Promise<boolean>;
}) {
  const fileId = useId();
  const [fileError, setFileError] = useState<string | null>(null);
  const { register, handleSubmit, control, setValue, setError, reset, formState: { errors, isSubmitting } } = useForm<ImportForm>({
    resolver: zodResolver(importFormSchema),
    defaultValues: EMPTY_IMPORT,
  });
  const [text, replaceExisting] = useWatch({ control, name: ['text', 'replaceExisting'] });
  const preview = parseQuestionImport(text ?? '', modes);
  const starters = starterQuestionsFor(collectionId);

  const close = () => {
    reset(EMPTY_IMPORT);
    setFileError(null);
    onClose();
  };

  const fill = (value: string) => setValue('text', value, { shouldValidate: errors.text != null });

  const readFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      setFileError(`${file.name} is larger than 2 MB. Split it into smaller files.`);
      return;
    }
    setFileError(null);
    fill(await file.text());
  };

  const count = preview.questions.length;
  const submitLabel = count === 0 ? 'Import questions' : replaceExisting && existingCount > 0 ? `Replace with ${count} questions` : `Add ${count} ${count === 1 ? 'question' : 'questions'}`;

  return (
    <FormDialog
      open={open}
      icon={<Upload aria-hidden />}
      title="Import questions"
      description={`Into ${categoryName}. Paste JSON or CSV, or choose a file. Each row needs a question, four options and the answer.`}
      submitLabel={submitLabel}
      submitting={isSubmitting}
      onClose={close}
      onSubmit={handleSubmit(async (values) => {
        const { questions } = parseQuestionImport(values.text, modes);
        if (questions.length === 0) {
          setError('text', { message: 'No row is a valid question yet. Fix the problems listed below.' });
          return;
        }
        if (await onImport(questions, values.replaceExisting && existingCount > 0)) close();
      })}
    >
      <div className="flex flex-wrap gap-2">
        <label htmlFor={fileId} className={buttonVariants({ variant: 'outline', className: 'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring' })}>
          <FileUp aria-hidden />
          Choose a .json or .csv file
          <input id={fileId} type="file" accept=".json,.csv,application/json,text/csv" className="sr-only" onChange={(e) => void readFile(e)} />
        </label>
        {starters.length > 0 && (
          <Button variant="secondary" onClick={() => fill(JSON.stringify(starters, null, 2))}>
            <Sparkles aria-hidden />
            Load {starters.length} starter questions
          </Button>
        )}
      </div>
      {fileError && <p role="alert" className="text-sm text-danger">{fileError}</p>}

      <TextAreaField
        label="Questions (JSON or CSV)"
        rows={10}
        spellCheck={false}
        placeholder={PLACEHOLDER}
        className="[&_textarea]:font-mono [&_textarea]:text-xs"
        hint="CSV columns: question, option1–option4, answer (text, A–D or 1–4), difficulty (Easy, Medium, Hard) and mode (optional)."
        error={errors.text?.message}
        {...register('text')}
      />

      {(text ?? '').trim() !== '' && (
        <div aria-live="polite" className="flex flex-col gap-2 rounded-xl border border-border bg-muted/40 p-4 text-sm">
          <p className="flex items-center gap-2 font-medium">
            <CircleCheck aria-hidden className={count > 0 ? 'size-4 text-success' : 'size-4 text-muted-foreground'} />
            {count} {count === 1 ? 'question is' : 'questions are'} ready to import
          </p>
          {preview.errors.length > 0 && (
            <div className="flex flex-col gap-1 text-danger">
              <p className="flex items-center gap-2 font-medium">
                <TriangleAlert aria-hidden className="size-4" />
                {preview.errors.length} {preview.errors.length === 1 ? 'row will be skipped' : 'rows will be skipped'}
              </p>
              <ul className="ml-6 list-disc">
                {preview.errors.slice(0, SHOWN_ERRORS).map((error) => <li key={error}>{error}</li>)}
                {preview.errors.length > SHOWN_ERRORS && <li>…and {preview.errors.length - SHOWN_ERRORS} more</li>}
              </ul>
            </div>
          )}
        </div>
      )}

      {existingCount > 0 && (
        <CheckboxField
          label={`Delete the ${existingCount} questions already in ${categoryName}`}
          hint="Use this to swap an old question bank for a new one. You’ll be asked to confirm."
          {...register('replaceExisting')}
        />
      )}
    </FormDialog>
  );
}
