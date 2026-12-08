import { useState } from 'react';
import { CheckCheck, MessageSquare, RotateCcw } from 'lucide-react';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminResource } from '@/hooks/useAdminResource';
import { deleteFeedback, listFeedback, setFeedbackStatus } from '@/lib/admin-api';

export function FeedbackTab() {
  const feedback = useAdminResource(listFeedback, [], 'Could not load feedback');
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  const toggleStatus = async (id: string, resolved: boolean) => {
    setUpdating(id);
    await feedback.mutate(
      () => setFeedbackStatus(id, resolved ? 'new' : 'resolved'),
      resolved ? 'Marked as new' : 'Marked as resolved',
      'Could not update the feedback'
    );
    setUpdating(null);
  };

  return (
    <>
      <AdminTable
        noun="messages"
        items={feedback.data}
        loading={feedback.loading}
        error={feedback.error}
        onRetry={feedback.reload}
        getKey={(f) => f.id}
        getSearchText={(f) => `${f.Feedback} ${f['Any Recommendation']} ${f.Name ?? ''} ${f.Email ?? ''}`}
        empty={{ icon: <MessageSquare aria-hidden />, title: 'No feedback yet', description: 'Messages players send from the Feedback page land here.' }}
        columns={[
          {
            header: 'Message',
            cell: (f) => (
              <span className="block min-w-0 max-w-lg">
                <span className="block">{f.Feedback}</span>
                {f['Any Recommendation'] && <span className="mt-1 block text-muted-foreground">Idea: {f['Any Recommendation']}</span>}
              </span>
            ),
          },
          {
            header: 'From',
            cell: (f) => (
              <span className="block min-w-0">
                <span className="block font-medium">{f.Name ?? 'Guest user'}</span>
                <span className="block truncate text-muted-foreground">{f.Created ? new Date(f.Created).toLocaleDateString() : ''}</span>
              </span>
            ),
          },
          { header: 'Status', cell: (f) => (f.Status === 'resolved' ? <Badge tone="success">Resolved</Badge> : <Badge tone="primary">New</Badge>) },
        ]}
        rowActions={(f) => (
          <>
            <Button
              variant="outline"
              size="icon"
              loading={updating === f.id}
              aria-label={f.Status === 'resolved' ? 'Mark as new' : 'Mark as resolved'}
              title={f.Status === 'resolved' ? 'Mark as new' : 'Mark as resolved'}
              onClick={() => void toggleStatus(f.id, f.Status === 'resolved')}
            >
              {updating !== f.id && (f.Status === 'resolved' ? <RotateCcw aria-hidden /> : <CheckCheck aria-hidden />)}
            </Button>
            <EditDeleteActions
              label="message"
              onDelete={() =>
                setPendingDelete({
                  what: 'this message',
                  consequence: `${f.Name ?? 'The player'}’s feedback is removed for good.`,
                  run: async () => { await feedback.mutate(() => deleteFeedback(f.id), 'Feedback deleted', 'Could not delete the feedback'); },
                })
              }
            />
          </>
        )}
      />
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
