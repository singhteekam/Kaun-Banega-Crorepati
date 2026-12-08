import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookPlus, Sparkles, Star } from 'lucide-react';
import { z } from 'zod';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { FormDialog } from '@/components/admin/FormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckboxField, SelectField, TextAreaField, TextField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { deleteQuiz, listQuizzes, saveQuiz } from '@/lib/admin-api';
import { fetchCategories } from '@/lib/api';
import { ALL_CATEGORIES_ID, categoryLabel } from '@/lib/categories';
import { DIFFICULTIES, type Category, type Quiz } from '@/lib/types';

const quizFormSchema = z.object({
  title: z.string().trim().min(3, 'Enter a title of at least 3 characters').max(60, 'Keep it under 60 characters'),
  description: z.string().trim().max(160, 'Keep it under 160 characters'),
  category: z.string().min(1, 'Pick a category'),
  difficulty: z.enum(DIFFICULTIES),
  featured: z.boolean(),
  active: z.boolean(),
});
type QuizForm = z.infer<typeof quizFormSchema>;

const DIFFICULTY_TONE = { Easy: 'success', Medium: 'warning', Hard: 'danger' } as const;

export function QuizzesTab() {
  const quizzes = useAdminResource(
    async () => {
      const [list, categories] = await Promise.all([listQuizzes(), fetchCategories()]);
      return { list, categories };
    },
    [],
    'Could not load quizzes'
  );
  const categories: Category[] = quizzes.data?.categories ?? [];
  const [dialog, setDialog] = useState<{ editing: Quiz | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const editing = dialog?.editing ?? null;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<QuizForm>({
    resolver: zodResolver(quizFormSchema),
    values: {
      title: editing?.title ?? '',
      description: editing?.description ?? '',
      category: editing?.category ?? ALL_CATEGORIES_ID,
      difficulty: editing?.difficulty ?? 'Medium',
      featured: editing?.featured ?? true,
      active: editing?.active ?? true,
    },
  });

  const save = handleSubmit(async (values) => {
    const ok = await quizzes.mutate(() => saveQuiz(values, editing?.id), editing ? 'Quiz updated' : 'Quiz published', 'Could not save the quiz');
    if (ok) setDialog(null);
  });

  return (
    <>
      <AdminTable
        noun="quizzes"
        items={quizzes.data?.list}
        loading={quizzes.loading}
        error={quizzes.error}
        onRetry={quizzes.reload}
        getKey={(q) => q.id}
        getSearchText={(q) => `${q.title} ${q.description} ${categoryLabel(q.category, categories)} ${q.difficulty}`}
        toolbar={<Button onClick={() => setDialog({ editing: null })}><BookPlus aria-hidden />New quiz</Button>}
        empty={{ icon: <Sparkles aria-hidden />, title: 'No quizzes yet', description: 'Featured quizzes show on the home page. Create one to give players a themed challenge.' }}
        columns={[
          {
            header: 'Quiz',
            cell: (q) => (
              <span className="block min-w-0">
                <span className="flex items-center justify-end gap-1.5 font-medium md:justify-start">
                  {q.featured && <Star aria-label="Featured" className="size-4 shrink-0 fill-gold text-gold" />}
                  {q.title}
                </span>
                <span className="block text-muted-foreground">{q.description || 'No description'}</span>
              </span>
            ),
          },
          { header: 'Category', cell: (q) => categoryLabel(q.category, categories) },
          { header: 'Difficulty', cell: (q) => <Badge tone={DIFFICULTY_TONE[q.difficulty]}>{q.difficulty}</Badge> },
          { header: 'Status', cell: (q) => (q.active ? <Badge tone="success">Live</Badge> : <Badge>Hidden</Badge>) },
        ]}
        rowActions={(q) => (
          <EditDeleteActions
            label={q.title}
            onEdit={() => setDialog({ editing: q })}
            onDelete={() =>
              setPendingDelete({
                what: `the quiz “${q.title}”`,
                consequence: 'It is removed from the home page. The questions of its category are not affected.',
                run: async () => { await quizzes.mutate(() => deleteQuiz(q.id), 'Quiz deleted', 'Could not delete the quiz'); },
              })
            }
          />
        )}
      />
      <FormDialog
        open={dialog != null}
        icon={<BookPlus aria-hidden />}
        title={editing ? 'Edit quiz' : 'New quiz'}
        description="A quiz plays the questions of the category you choose."
        submitLabel={editing ? 'Save changes' : 'Publish quiz'}
        submitting={isSubmitting}
        onClose={() => setDialog(null)}
        onSubmit={save}
      >
        <TextField label="Title" placeholder="Cricket Legends" error={errors.title?.message} {...register('title')} />
        <TextAreaField label="Description" rows={2} placeholder="From Kapil’s Devils to the 2011 final: how well do you know Indian cricket?" error={errors.description?.message} {...register('description')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Category"
            options={[{ value: ALL_CATEGORIES_ID, label: 'All categories' }, ...categories.map((c) => ({ value: c.id, label: c.name }))]}
            error={errors.category?.message}
            {...register('category')}
          />
          <SelectField label="Difficulty" options={DIFFICULTIES.map((d) => ({ value: d, label: d }))} error={errors.difficulty?.message} {...register('difficulty')} />
        </div>
        <CheckboxField label="Featured" hint="Show it in “Today’s picks” on the home page." {...register('featured')} />
        <CheckboxField label="Live" hint="Hidden quizzes stay here but players don’t see them." {...register('active')} />
      </FormDialog>
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
