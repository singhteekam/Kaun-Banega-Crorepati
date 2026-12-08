import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ShieldCheck, UserPlus, Users } from 'lucide-react';
import { z } from 'zod';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { FormDialog } from '@/components/admin/FormDialog';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SelectField, TextField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { createUser, deleteUserAccount, listUsers, renameUser, setUserRole } from '@/lib/admin-api';
import { ROLES, type UserProfile } from '@/lib/types';
import { useAuthController } from '@/services/auth_controller';

const userFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter the player’s name').max(60, 'Keep it under 60 characters'),
  email: z.string().trim().toLowerCase().pipe(z.email('Enter a valid e-mail address')),
  role: z.enum(ROLES),
});
type UserForm = z.infer<typeof userFormSchema>;

function UserDialog({ editing, open, onClose, onSave }: {
  editing: UserProfile | null;
  open: boolean;
  onClose: () => void;
  onSave: (values: UserForm) => Promise<boolean>;
}) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<UserForm>({
    resolver: zodResolver(userFormSchema),
    values: { name: editing?.Name ?? '', email: editing?.Email ?? '', role: editing?.Role ?? 'user' },
  });
  return (
    <FormDialog
      open={open}
      icon={<UserPlus aria-hidden />}
      title={editing ? 'Edit user' : 'Add a user'}
      description={editing ? 'Rename the player or change their role.' : 'They become a regular player; give roles after their first sign-in.'}
      submitLabel={editing ? 'Save changes' : 'Add user'}
      submitting={isSubmitting}
      onClose={onClose}
      onSubmit={handleSubmit(async (values) => { if (await onSave(values)) onClose(); })}
    >
      <TextField label="Name" autoComplete="off" placeholder="Priya Sharma" error={errors.name?.message} {...register('name')} />
      <TextField label="E-mail" type="email" placeholder="priya.sharma@gmail.com" readOnly={editing != null} hint={editing ? 'E-mail can’t be changed: it identifies the account.' : undefined} error={errors.email?.message} {...register('email')} />
      {editing && (
        <SelectField
          label="Role"
          options={ROLES.map((r) => ({ value: r, label: r === 'admin' ? 'Admin: full access to this panel' : 'User: plays quizzes' }))}
          error={errors.role?.message}
          {...register('role')}
        />
      )}
    </FormDialog>
  );
}

export function UsersTab() {
  const me = useAuthController((s) => s.user);
  const users = useAdminResource(listUsers, [], 'Could not load users');
  const [dialog, setDialog] = useState<{ editing: UserProfile | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const save = (values: UserForm) => {
    const editing = dialog?.editing;
    if (!editing) return users.mutate(() => createUser(values.name, values.email), 'User added', 'Could not add the user');
    return users.mutate(
      async () => {
        if (values.name !== editing.Name) await renameUser(editing.Email, values.name);
        if (values.role !== editing.Role) await setUserRole(editing.Email, values.role);
      },
      'User updated',
      'Could not update the user'
    );
  };

  return (
    <>
      <AdminTable
        noun="users"
        items={users.data}
        loading={users.loading}
        error={users.error}
        onRetry={users.reload}
        getKey={(u) => u.id}
        getSearchText={(u) => `${u.Name ?? ''} ${u.Email} ${u.Role}`}
        toolbar={<Button onClick={() => setDialog({ editing: null })}><UserPlus aria-hidden />New user</Button>}
        empty={{ icon: <Users aria-hidden />, title: 'No users yet', description: 'Players appear here after their first Google sign-in. You can also add one yourself.' }}
        columns={[
          {
            header: 'Player',
            cell: (u) => (
              <span className="flex min-w-0 items-center justify-end gap-3 md:justify-start">
                <Avatar name={u.Name ?? u.Email} src={u.PhotoURL} className="hidden size-9 md:inline-flex" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{u.Name ?? 'Unnamed player'}</span>
                  <span className="block truncate text-muted-foreground">{u.Email}</span>
                </span>
              </span>
            ),
          },
          {
            header: 'Role',
            cell: (u) => (u.Role === 'admin' ? <Badge tone="primary"><ShieldCheck aria-hidden />Admin</Badge> : <Badge>User</Badge>),
          },
          { header: 'Last sign-in', cell: (u) => u['SignIn time']?.toLocaleString() ?? 'Not yet', className: 'text-muted-foreground' },
        ]}
        rowActions={(u) => (
          <EditDeleteActions
            label={u.Name ?? u.Email}
            onEdit={() => setDialog({ editing: u })}
            onDelete={u.Email === me?.email ? undefined : () =>
              setPendingDelete({
                what: `${u.Name ?? u.Email}’s account`,
                consequence: 'Their sign-in, profile and notification devices are removed. Their scores stay on the leaderboard until you delete them.',
                run: async () => { await users.mutate(() => deleteUserAccount(u.Email), 'User deleted', 'Could not delete the user'); },
              })
            }
          />
        )}
      />
      <UserDialog open={dialog != null} editing={dialog?.editing ?? null} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
