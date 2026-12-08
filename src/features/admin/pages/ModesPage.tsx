import { useState } from 'react';
import { Layers, Lock, LockOpen, Plus, Sparkles } from 'lucide-react';
import { AdminTable, EditDeleteActions } from '@/components/admin/AdminTable';
import { ConfirmDelete, type PendingDelete } from '@/components/admin/ConfirmDelete';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ModeDialog } from '@/features/admin/components/ModeDialog';
import { useAdminResource } from '@/hooks/useAdminResource';
import { addStarterModes, deleteMode, listModes, saveMode } from '@/lib/admin-api';
import { describeUnlock } from '@/lib/modes';
import type { Mode } from '@/lib/types';

function UnlockBadge({ type, value }: { type: Mode['unlockType']; value: number }) {
  return type === 'free' ? (
    <Badge tone="success"><LockOpen aria-hidden />Open</Badge>
  ) : (
    <Badge tone="gold"><Lock aria-hidden />{describeUnlock(type, value)}</Badge>
  );
}

export default function ModesPage() {
  const modes = useAdminResource(listModes, [], 'Could not load modes');
  const [dialog, setDialog] = useState<{ editing: Mode | null } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [addingStarters, setAddingStarters] = useState(false);
  const nextOrder = Math.max(0, ...(modes.data ?? []).map((m) => m.order)) + 1;

  const save = (values: Omit<Mode, 'id'>) => {
    const editing = dialog?.editing;
    return modes.mutate(() => saveMode(values, editing?.id), editing ? 'Mode updated' : 'Mode created', 'Could not save the mode', values.name);
  };

  const addStarters = async () => {
    setAddingStarters(true);
    await modes.mutate(addStarterModes, 'Starter modes added', 'Could not add the starter modes', 'Classic, Quick Fire and Expert');
    setAddingStarters(false);
  };

  return (
    <>
      <AdminTable
        noun="modes"
        items={modes.data}
        loading={modes.loading}
        error={modes.error}
        onRetry={modes.reload}
        getKey={(m) => m.id}
        getSearchText={(m) => `${m.name} ${m.description} ${m.difficulty} ${m.levels.map((l) => l.name).join(' ')}`}
        toolbar={<Button onClick={() => setDialog({ editing: null })}><Plus aria-hidden />New mode</Button>}
        empty={{
          icon: <Layers aria-hidden />,
          title: 'No modes yet',
          description: 'Modes are ways to play, like Classic or Quick Fire. Start from three ready-made ones and edit them, or create your own.',
          action: (
            <>
              <Button loading={addingStarters} onClick={() => void addStarters()}>{!addingStarters && <Sparkles aria-hidden />}Add starter modes</Button>
              <Button variant="outline" onClick={() => setDialog({ editing: null })}><Plus aria-hidden />Create a mode</Button>
            </>
          ),
        }}
        columns={[
          {
            header: 'Mode',
            cell: (m) => (
              <span className="block min-w-0">
                <span className="flex items-center justify-end gap-2 font-medium md:justify-start">
                  {m.name}
                  {!m.active && <Badge>Hidden</Badge>}
                </span>
                <span className="block max-w-xs text-muted-foreground md:truncate">{m.description || 'No description'}</span>
              </span>
            ),
          },
          { header: 'Format', cell: (m) => `${m.questionsPerLevel} questions · ${m.secondsPerQuestion}s · ${m.difficulty}`, className: 'whitespace-nowrap text-muted-foreground' },
          { header: 'Unlock', cell: (m) => <UnlockBadge type={m.unlockType} value={m.unlockValue} /> },
          {
            header: 'Levels',
            cell: (m) => (
              <span className="flex flex-wrap justify-end gap-1 md:justify-start" title={m.levels.map((l) => `${l.name}: ${describeUnlock(l.unlockType, l.unlockValue)}`).join('\n')}>
                {m.levels.map((l, i) => <Badge key={`${i}-${l.name}`}>{l.name}</Badge>)}
              </span>
            ),
            className: 'hidden lg:table-cell',
          },
        ]}
        rowActions={(m) => (
          <EditDeleteActions
            label={m.name}
            onEdit={() => setDialog({ editing: m })}
            onDelete={() =>
              setPendingDelete({
                what: `the ${m.name} mode`,
                consequence: 'Players can no longer pick it. Questions tagged with it keep their tag until you edit them.',
                run: async () => { await modes.mutate(() => deleteMode(m.id), 'Mode deleted', 'Could not delete the mode', m.name); },
              })
            }
          />
        )}
      />
      <ModeDialog open={dialog != null} editing={dialog?.editing ?? null} nextOrder={nextOrder} onClose={() => setDialog(null)} onSave={save} />
      <ConfirmDelete pending={pendingDelete} onClose={() => setPendingDelete(null)} />
    </>
  );
}
