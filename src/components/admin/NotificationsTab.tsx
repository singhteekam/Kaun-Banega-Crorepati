import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BellRing, Send } from 'lucide-react';
import { z } from 'zod';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { FormDialog } from '@/components/admin/FormDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TextAreaField, TextField } from '@/components/ui/field';
import { useAdminResource } from '@/hooks/useAdminResource';
import { deleteNotification, listNotifications, queueNotification } from '@/lib/admin-api';
import { ROUTES } from '@/lib/navigation';
import type { PushNotification } from '@/lib/types';
import { useAuthController } from '@/services/auth_controller';

const notificationFormSchema = z.object({
  title: z.string().trim().min(3, 'Enter a short title').max(60, 'Keep it under 60 characters'),
  body: z.string().trim().min(5, 'Write the message').max(180, 'Keep it under 180 characters so it fits on a lock screen'),
  link: z.string().trim().toLowerCase().regex(/^\/[a-z0-9/_-]*$/, `Use an app path such as ${ROUTES.home}`),
  target: z.union([z.literal('all'), z.string().trim().toLowerCase().pipe(z.email('Enter “all” or one player’s e-mail'))]),
});
type NotificationForm = z.infer<typeof notificationFormSchema>;

const STATUS_TONE = { queued: 'warning', sent: 'success', failed: 'danger' } as const;
const BLANK: NotificationForm = { title: '', body: '', link: ROUTES.home, target: 'all' };

export function NotificationsTab() {
  const me = useAuthController((s) => s.user);
  const notifications = useAdminResource(listNotifications, [], 'Could not load notifications');
  const [draft, setDraft] = useState<NotificationForm | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<NotificationForm>({
    resolver: zodResolver(notificationFormSchema),
    values: draft ?? BLANK,
  });

  const send = handleSubmit(async (values) => {
    const ok = await notifications.mutate(() => queueNotification(values, me?.email ?? ''), 'Notification queued', 'Could not send the notification');
    if (ok) setDraft(null);
  });

  return (
    <>
      <AdminTable
        noun="notifications"
        items={notifications.data}
        loading={notifications.loading}
        error={notifications.error}
        onRetry={notifications.reload}
        getKey={(n) => n.id}
        getSearchText={(n) => `${n.title} ${n.body} ${n.target} ${n.status}`}
        toolbar={<Button onClick={() => setDraft(BLANK)}><Send aria-hidden />New notification</Button>}
        empty={{ icon: <BellRing aria-hidden />, title: 'No notifications sent yet', description: 'Tell players about a new quiz or remind them that today’s challenge is live.' }}
        columns={[
          {
            header: 'Message',
            cell: (n) => (
              <span className="block min-w-0 max-w-md">
                <span className="block font-medium">{n.title}</span>
                <span className="block text-muted-foreground">{n.body}</span>
              </span>
            ),
          },
          { header: 'To', cell: (n) => (n.target === 'all' ? 'All players' : n.target) },
          {
            header: 'Status',
            cell: (n) => (
              <span className="flex flex-col items-end gap-1 md:items-start" title={n.error}>
                <Badge tone={STATUS_TONE[n.status]}>{n.status === 'queued' ? 'Sending' : n.status === 'sent' ? 'Sent' : 'Failed'}</Badge>
                {n.status !== 'queued' && (
                  <span className="text-xs text-muted-foreground">
                    {n.successCount} delivered{n.failureCount > 0 ? ` · ${n.failureCount} failed` : ''}
                  </span>
                )}
              </span>
            ),
          },
          { header: 'Created', cell: (n) => n.createdAt?.toLocaleString() ?? 'Just now', className: 'whitespace-nowrap text-muted-foreground' },
        ]}
        rowActions={(n) => (
          <EditDeleteActions
            label={n.title}
            onEdit={() => setDraft({ title: n.title, body: n.body, link: (n.link || ROUTES.home).toLowerCase(), target: n.target })}
            onDelete={() =>
              setPendingDelete({
                what: `the notification “${n.title}”`,
                consequence: 'It is removed from this history. Notifications already delivered stay on players’ devices.',
                run: async () => { await notifications.mutate(() => deleteNotification(n.id), 'Notification deleted', 'Could not delete the notification'); },
              })
            }
          />
        )}
      />
      <FormDialog
        open={draft != null}
        icon={<BellRing aria-hidden />}
        title="Send a notification"
        description="Delivered to every device that turned on notifications in Settings. Editing a past one sends it again."
        submitLabel="Send now"
        submitting={isSubmitting}
        onClose={() => setDraft(null)}
        onSubmit={send}
      >
        <TextField label="Title" placeholder="Today’s challenge is live" error={errors.title?.message} {...register('title')} />
        <TextAreaField label="Message" rows={3} placeholder="Heritage and History is up today. Can you reach ₹ 3,20,000?" error={errors.body?.message} {...register('body')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Opens page" placeholder={ROUTES.home} error={errors.link?.message} {...register('link')} />
          <TextField label="Send to" placeholder="all" hint="“all”, or one player’s e-mail." error={errors.target?.message} {...register('target')} />
        </div>
      </FormDialog>
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
