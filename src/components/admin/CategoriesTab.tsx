import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Download, FolderPlus, LayoutGrid } from 'lucide-react';
import { z } from 'zod';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { FormDialog } from '@/components/admin/FormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckboxField, TextAreaField, TextField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { categoryIdFor, deleteCategory, importDefaultCategories, listCategories, saveCategory } from '@/lib/admin-api';
import type { Category } from '@/lib/types';

const categoryFormSchema = z.object({
  name: z.string().trim().min(3, 'Enter a name of at least 3 characters').max(50, 'Keep it under 50 characters'),
  description: z.string().trim().max(140, 'Keep it under 140 characters'),
  order: z.number({ error: 'Enter a number' }).int('Use a whole number').min(0, 'Use 0 or more'),
  active: z.boolean(),
});
type CategoryForm = z.infer<typeof categoryFormSchema>;

export function CategoriesTab() {
  const categories = useAdminResource(listCategories, [], 'Could not load categories');
  const [dialog, setDialog] = useState<{ editing: Category | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [importing, setImporting] = useState(false);
  const editing = dialog?.editing ?? null;
  const nextOrder = (categories.data?.reduce((max, c) => Math.max(max, c.order), 0) ?? 0) + 1;

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<CategoryForm>({
    resolver: zodResolver(categoryFormSchema),
    values: {
      name: editing?.name ?? '',
      description: editing?.description ?? '',
      order: editing?.order ?? nextOrder,
      active: editing?.active ?? true,
    },
  });

  const save = handleSubmit(async (values) => {
    const id = editing?.id ?? categoryIdFor(values.name);
    if (!editing && categories.data?.some((c) => c.id === id)) {
      setError('name', { message: `A category called “${values.name}” already exists.` });
      return;
    }
    const ok = await categories.mutate(() => saveCategory({ id, ...values }), editing ? 'Category updated' : 'Category added', 'Could not save the category');
    if (ok) setDialog(null);
  });

  const importDefaults = async () => {
    setImporting(true);
    await categories.mutate(importDefaultCategories, 'Built-in categories imported', 'Could not import the categories');
    setImporting(false);
  };

  return (
    <>
      <AdminTable
        noun="categories"
        items={categories.data}
        loading={categories.loading}
        error={categories.error}
        onRetry={categories.reload}
        getKey={(c) => c.id}
        getSearchText={(c) => `${c.name} ${c.description} ${c.id}`}
        toolbar={<Button onClick={() => setDialog({ editing: null })}><FolderPlus aria-hidden />New category</Button>}
        empty={{
          icon: <LayoutGrid aria-hidden />,
          title: 'Players see the 7 built-in categories',
          description: 'Import them to edit names, order and descriptions, or add a brand-new category.',
          action: <Button variant="secondary" loading={importing} onClick={() => void importDefaults()}>{!importing && <Download aria-hidden />}Import built-in categories</Button>,
        }}
        columns={[
          { header: 'Order', cell: (c) => <span className="tabular-nums">{c.order}</span>, className: 'w-20' },
          {
            header: 'Category',
            cell: (c) => (
              <span className="block min-w-0">
                <span className="block font-medium">{c.name}</span>
                <span className="block text-muted-foreground">{c.description || 'No description'}</span>
              </span>
            ),
          },
          { header: 'Status', cell: (c) => (c.active ? <Badge tone="success">Live</Badge> : <Badge>Hidden</Badge>) },
        ]}
        rowActions={(c) => (
          <EditDeleteActions
            label={c.name}
            onEdit={() => setDialog({ editing: c })}
            onDelete={() =>
              setPendingDelete({
                what: `the category “${c.name}”`,
                consequence: 'It disappears from the category list. Its questions are kept, so adding it again brings them back.',
                run: async () => { await categories.mutate(() => deleteCategory(c.id), 'Category deleted', 'Could not delete the category'); },
              })
            }
          />
        )}
      />
      <FormDialog
        open={dialog != null}
        icon={<FolderPlus aria-hidden />}
        title={editing ? 'Edit category' : 'New category'}
        description={editing ? `Questions live in the “${editing.id}” collection.` : 'Add questions to it from the Questions tab once it’s saved.'}
        submitLabel={editing ? 'Save changes' : 'Add category'}
        submitting={isSubmitting}
        onClose={() => setDialog(null)}
        onSubmit={save}
      >
        <TextField label="Name" placeholder="Geography and Travel" error={errors.name?.message} {...register('name')} />
        <TextAreaField label="Description" rows={2} placeholder="Capitals, rivers and wonders of the world." error={errors.description?.message} {...register('description')} />
        <TextField label="Display order" type="number" inputMode="numeric" min={0} error={errors.order?.message} {...register('order', { valueAsNumber: true })} />
        <CheckboxField label="Live" hint="Hidden categories can’t be picked or chosen as the daily challenge." {...register('active')} />
      </FormDialog>
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
