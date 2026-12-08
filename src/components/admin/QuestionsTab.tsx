import { useState } from 'react';
import { CircleHelp, Plus } from 'lucide-react';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { QuestionDialog } from '@/components/admin/QuestionDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAsync } from '@/hooks/useAsync';
import { deleteQuestion, listQuestions, saveQuestion } from '@/lib/admin-api';
import { fetchCategories } from '@/lib/api';
import { ALL_CATEGORIES_ID, categoryLabel } from '@/lib/categories';
import { formToQuestion, type QuestionForm } from '@/lib/question-form';
import type { Question } from '@/lib/types';

/** The questions of one collection. Keyed by collection, so switching banks starts from a fresh loading state. */
function QuestionBank({ collectionId, categoryName }: { collectionId: string; categoryName: string }) {
  const questions = useAdminResource(() => listQuestions(collectionId), [collectionId], 'Could not load questions');
  const [dialog, setDialog] = useState<{ editing: Question | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const save = (values: QuestionForm) => {
    const editing = dialog?.editing;
    return questions.mutate(
      () => saveQuestion(collectionId, formToQuestion(values), editing?.id),
      editing ? 'Question updated' : 'Question added',
      'Could not save the question'
    );
  };

  return (
    <>
      <AdminTable
        noun="questions"
        items={questions.data}
        loading={questions.loading}
        error={questions.error}
        onRetry={questions.reload}
        getKey={(q) => q.id}
        getSearchText={(q) => `${q.question} ${q.option1} ${q.option2} ${q.option3} ${q.option4}`}
        toolbar={<Button onClick={() => setDialog({ editing: null })}><Plus aria-hidden />New question</Button>}
        empty={{
          icon: <CircleHelp aria-hidden />,
          title: `No questions in ${categoryName} yet`,
          description: 'Players can’t play a category without questions. Add at least 16 for a full game.',
          action: <Button variant="secondary" onClick={() => setDialog({ editing: null })}><Plus aria-hidden />Add the first question</Button>,
        }}
        columns={[
          { header: 'Question', cell: (q) => <span className="block max-w-md font-medium md:line-clamp-2">{q.question}</span> },
          { header: 'Answer', cell: (q) => <Badge tone="success">{q.answer}</Badge> },
          { header: 'Options', cell: (q) => <span className="text-muted-foreground">{[q.option1, q.option2, q.option3, q.option4].join(' · ')}</span>, className: 'hidden lg:table-cell' },
        ]}
        rowActions={(q) => (
          <EditDeleteActions
            label="question"
            onEdit={() => setDialog({ editing: q })}
            onDelete={() =>
              setPendingDelete({
                what: 'this question',
                consequence: `“${q.question}” is removed from ${categoryName} for good.`,
                run: async () => { await questions.mutate(() => deleteQuestion(collectionId, q.id), 'Question deleted', 'Could not delete the question'); },
              })
            }
          />
        )}
      />
      <QuestionDialog open={dialog != null} editing={dialog?.editing ?? null} categoryName={categoryName} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}

export function QuestionsTab() {
  const [collectionId, setCollectionId] = useState(ALL_CATEGORIES_ID);
  const categories = useAsync(fetchCategories, [], { errorTitle: 'Could not load categories' });

  return (
    <>
      <SelectField
        label="Question bank"
        className="mb-4 sm:max-w-sm"
        value={collectionId}
        onChange={(e) => setCollectionId(e.target.value)}
        disabled={categories.loading}
        hint="“All categories” is the mixed bank used by the home page Play button."
        options={[{ value: ALL_CATEGORIES_ID, label: 'All categories' }, ...(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))]}
      />
      <QuestionBank key={collectionId} collectionId={collectionId} categoryName={categoryLabel(collectionId, categories.data)} />
    </>
  );
}
