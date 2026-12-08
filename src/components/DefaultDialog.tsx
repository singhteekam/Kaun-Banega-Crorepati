import AlertDialog from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';
import { useDialog } from '@/stores/dialog';

/** Renders the dialog opened with defaultDialog(...) (src/stores/dialog.ts). */
export default function DefaultDialog() {
  const current = useDialog((s) => s.current);
  const back = useDialog((s) => s.back);

  const dismiss = () => {
    if (current?.barrierDismissible !== false) back();
  };

  return (
    <AlertDialog
      open={current != null}
      onDismiss={dismiss}
      size={current?.size ?? 'md'}
      icon={current?.icon}
      title={current?.title ?? ''}
      description={current?.middleText}
      content={current?.content}
      actions={
        current && (
          <>
            {(current.onCancel != null || current.textCancel != null) && (
              <Button
                variant="outline"
                onClick={() => {
                  current.onCancel?.();
                  back();
                }}
              >
                {current.textCancel ?? 'Cancel'}
              </Button>
            )}
            <Button
              onClick={() => {
                current.onConfirm?.();
                back();
              }}
            >
              {current.textConfirm ?? 'Got it'}
            </Button>
          </>
        )
      }
    />
  );
}
