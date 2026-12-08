import { useId, type FormEvent, type ReactNode } from 'react';
import AlertDialog from '@/components/AlertDialog';
import { Button } from '@/components/ui/button';

/** A modal form: fields in the body, Cancel and a submit button (with loading state) in the footer. */
export function FormDialog({
  open,
  title,
  description,
  icon,
  submitLabel,
  submitting,
  onSubmit,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description?: string;
  icon?: ReactNode;
  submitLabel: string;
  submitting: boolean;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const formId = useId();
  return (
    <AlertDialog
      open={open}
      size="lg"
      icon={icon}
      title={title}
      description={description}
      onDismiss={submitting ? () => undefined : onClose}
      content={
        <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          {children}
        </form>
      }
      actions={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={submitting}>
            {submitLabel}
          </Button>
        </>
      }
    />
  );
}
