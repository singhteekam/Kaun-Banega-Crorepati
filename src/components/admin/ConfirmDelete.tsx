import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import AlertDialog from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';

export interface PendingDelete {
  /** What is being deleted, e.g. "the quiz “Cricket Legends”". */
  what: string;
  consequence: string;
  run: () => Promise<void>;
}

/** "Delete …?" confirmation; keeps itself open (with a spinner) until the delete finishes. */
export function ConfirmDelete({ pending, onClose }: { pending: PendingDelete | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    if (!pending || busy) return;
    setBusy(true);
    try {
      await pending.run();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog
      open={pending != null}
      icon={<Trash2 aria-hidden />}
      title={`Delete ${pending?.what ?? ''}?`}
      description={pending?.consequence}
      onDismiss={busy ? () => undefined : onClose}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void confirm()}>
            {!busy && <Trash2 aria-hidden />}
            Delete
          </Button>
        </>
      }
    />
  );
}
