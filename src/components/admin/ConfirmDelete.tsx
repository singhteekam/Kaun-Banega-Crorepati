import { useState } from 'react';
import { Trash2, type LucideIcon } from 'lucide-react';
import AlertDialog from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';

export interface PendingDelete {
  /** What is being deleted, e.g. "the quiz “Cricket Legends”". */
  what: string;
  consequence: string;
  run: () => Promise<void>;
  /** The verb on the title and button for other destructive actions ("Ban"). Defaults to "Delete". */
  verb?: string;
  icon?: LucideIcon;
}

/** "Delete …?" confirmation; keeps itself open (with a spinner) until the action finishes. */
export function ConfirmDelete({ pending, onClose }: { pending: PendingDelete | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const verb = pending?.verb ?? 'Delete';
  const Icon = pending?.icon ?? Trash2;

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
      icon={<Icon aria-hidden />}
      title={`${verb} ${pending?.what ?? ''}?`}
      description={pending?.consequence}
      onDismiss={busy ? () => undefined : onClose}
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button variant="danger" loading={busy} onClick={() => void confirm()}>
            {!busy && <Icon aria-hidden />}
            {verb}
          </Button>
        </>
      }
    />
  );
}
