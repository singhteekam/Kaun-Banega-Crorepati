import { useState } from 'react';
import { CircleHelp, FilterX, Plus, Trash2, Upload } from 'lucide-react';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { ImportQuestionsDialog } from '@/components/admin/ImportQuestionsDialog';
import { QuestionDialog } from '@/components/admin/QuestionDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SelectField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { useAsync } from '@/hooks/useAsync';
import { deleteQuestion, deleteQuestions, importQuestions, listModes, listQuestions, saveQuestion } from '@/lib/admin-api';
import { fetchCategories } from '@/lib/api';
import { ALL_CATEGORIES_ID, categoryLabel } from '@/lib/categories';
import { formToQuestion, type QuestionForm } from '@/lib/question-form';
import { DIFFICULTIES, type Difficulty, type Mode, type Question, type QuestionDoc } from '@/lib/types';

const ANY = 'any';
const UNSET = 'unset';

interface Filters {
  mode: string;
  difficulty: string;
}

const matches = (q: Question, { mode, difficulty }: Filters) =>
  (mode === ANY || (mode === UNSET ? !q.mode : q.mode === mode)) &&
  (difficulty === ANY || (difficulty === UNSET ? !q.difficulty : q.difficulty === difficulty));

const DIFFICULTY_TONES: Record<Difficulty, 'success' | 'warning' | 'danger'> = { Easy: 'success', Medium: 'warning', Hard: 'danger' };

/** The questions of one collection. Keyed by collection, so switching banks starts from a fresh loading state. */
function QuestionBank({ collectionId, categoryName, modes, filters, onClearFilters }: {
  collectionId: string;
  categoryName: string;
  modes: Mode[];
  filters: Filters;
  onClearFilters: () => void;
}) {
  const questions = useAdminResource(() => listQuestions(collectionId), [collectionId], 'Could not load questions');
  const [dialog, setDialog] = useState<{ editing: Question | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [importing, setImporting] = useState(false);
  const existingCount = questions.data?.length ?? 0;
  const filtered = questions.data?.filter((q) => matches(q, filters));
  const selectedShown = (filtered ?? []).filter((q) => selected.has(q.id));
  const filtering = filters.mode !== ANY || filters.difficulty !== ANY;
  const modeName = (id?: string) => modes.find((m) => m.id === id)?.name;

  const save = (values: QuestionForm) => {
    const editing = dialog?.editing;
    return questions.mutate(
      () => saveQuestion(collectionId, formToQuestion(values), editing?.id),
      editing ? 'Question updated' : 'Question added',
      'Could not save the question',
      `${categoryName}: ${values.question}`
    );
  };

  const confirmBulkDelete = () => {
    const ids = selectedShown.map((q) => q.id);
    setPendingDelete({
      what: `${ids.length} ${ids.length === 1 ? 'question' : 'questions'}`,
      consequence: `They are removed from ${categoryName} for good. Players stop seeing them in their next game.`,
      run: async () => {
        const ok = await questions.mutate(() => deleteQuestions(collectionId, ids), `${ids.length} questions deleted`, 'Could not delete the questions', categoryName);
        if (ok) setSelected(new Set());
      },
    });
  };

  const runImport = (docs: QuestionDoc[], replaceExisting: boolean) =>
    questions.mutate(
      () => importQuestions(collectionId, docs, replaceExisting),
      `${docs.length} ${docs.length === 1 ? 'question' : 'questions'} imported`,
      'Could not import the questions',
      replaceExisting ? `${categoryName}: replaced ${existingCount} old questions` : categoryName
    );

  const handleImport = async (docs: QuestionDoc[], replaceExisting: boolean) => {
    if (!replaceExisting) return runImport(docs, false);
    setSelected(new Set());
    setPendingDelete({
      what: `the ${existingCount} questions in ${categoryName}`,
      consequence: `They are deleted for good and the ${docs.length} imported questions take their place.`,
      verb: 'Replace',
      run: async () => { await runImport(docs, true); },
    });
    return true;
  };

  const importButton = <Button variant="outline" onClick={() => setImporting(true)}><Upload aria-hidden />Import</Button>;
  const newButton = <Button onClick={() => setDialog({ editing: null })}><Plus aria-hidden />New question</Button>;

  return (
    <>
      <AdminTable
        noun="questions"
        items={filtered}
        loading={questions.loading}
        error={questions.error}
        onRetry={questions.reload}
        getKey={(q) => q.id}
        getSearchText={(q) => `${q.question} ${q.option1} ${q.option2} ${q.option3} ${q.option4}`}
        selection={{ selected, onChange: setSelected, getLabel: (q) => q.question }}
        toolbar={
          <>
            {selectedShown.length > 0 && (
              <Button variant="danger-outline" onClick={confirmBulkDelete}><Trash2 aria-hidden />Delete {selectedShown.length} selected</Button>
            )}
            {importButton}
            {newButton}
          </>
        }
        empty={
          filtering && (questions.data?.length ?? 0) > 0
            ? {
                icon: <FilterX aria-hidden />,
                title: 'No questions match these filters',
                description: `None of the ${questions.data?.length} questions in ${categoryName} have that mode and difficulty.`,
                action: <Button variant="outline" onClick={onClearFilters}>Clear filters</Button>,
              }
            : {
                icon: <CircleHelp aria-hidden />,
                title: `No questions in ${categoryName} yet`,
                description: 'Players can’t play a category without questions. Import a list (or the starter questions), or add them one by one. A full game needs 16.',
                action: (
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button onClick={() => setImporting(true)}><Upload aria-hidden />Import questions</Button>
                    <Button variant="outline" onClick={() => setDialog({ editing: null })}><Plus aria-hidden />Add one question</Button>
                  </div>
                ),
              }
        }
        columns={[
          { header: 'Question', cell: (q) => <span className="block max-w-md font-medium md:line-clamp-2">{q.question}</span> },
          { header: 'Answer', cell: (q) => <Badge tone="success">{q.answer}</Badge> },
          { header: 'Difficulty', cell: (q) => (q.difficulty ? <Badge tone={DIFFICULTY_TONES[q.difficulty]}>{q.difficulty}</Badge> : <span className="text-muted-foreground">Not rated</span>) },
          { header: 'Mode', cell: (q) => modeName(q.mode) ?? 'Any', className: 'text-muted-foreground' },
          { header: 'Options', cell: (q) => <span className="text-muted-foreground">{[q.option1, q.option2, q.option3, q.option4].join(' · ')}</span>, className: 'hidden xl:table-cell' },
        ]}
        rowActions={(q) => (
          <EditDeleteActions
            label="question"
            onEdit={() => setDialog({ editing: q })}
            onDelete={() =>
              setPendingDelete({
                what: 'this question',
                consequence: `“${q.question}” is removed from ${categoryName} for good.`,
                run: async () => { await questions.mutate(() => deleteQuestion(collectionId, q.id), 'Question deleted', 'Could not delete the question', q.question); },
              })
            }
          />
        )}
      />
      <QuestionDialog open={dialog != null} editing={dialog?.editing ?? null} categoryName={categoryName} modes={modes} onClose={() => setDialog(null)} onSave={save} />
      <ImportQuestionsDialog
        open={importing}
        collectionId={collectionId}
        categoryName={categoryName}
        existingCount={existingCount}
        modes={modes}
        onClose={() => setImporting(false)}
        onImport={handleImport}
      />
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}

const NO_FILTERS: Filters = { mode: ANY, difficulty: ANY };

export function QuestionsTab() {
  const [collectionId, setCollectionId] = useState(ALL_CATEGORIES_ID);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const categories = useAsync(fetchCategories, [], { errorTitle: 'Could not load categories' });
  const modes = useAsync(listModes, [], { errorTitle: 'Could not load modes' });

  return (
    <>
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <SelectField
          label="Category"
          value={collectionId}
          onChange={(e) => setCollectionId(e.target.value)}
          disabled={categories.loading}
          options={[{ value: ALL_CATEGORIES_ID, label: 'All categories (mixed bank)' }, ...(categories.data ?? []).map((c) => ({ value: c.id, label: c.name }))]}
        />
        <SelectField
          label="Mode"
          value={filters.mode}
          onChange={(e) => setFilters({ ...filters, mode: e.target.value })}
          disabled={modes.loading}
          options={[{ value: ANY, label: 'All modes' }, ...(modes.data ?? []).map((m) => ({ value: m.id, label: m.name })), { value: UNSET, label: 'Not tagged' }]}
        />
        <SelectField
          label="Difficulty"
          value={filters.difficulty}
          onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
          options={[{ value: ANY, label: 'All difficulties' }, ...DIFFICULTIES.map((d) => ({ value: d, label: d })), { value: UNSET, label: 'Not rated' }]}
        />
      </div>
      <QuestionBank
        key={collectionId}
        collectionId={collectionId}
        categoryName={categoryLabel(collectionId, categories.data)}
        modes={modes.data ?? []}
        filters={filters}
        onClearFilters={() => setFilters(NO_FILTERS)}
      />
    </>
  );
}
