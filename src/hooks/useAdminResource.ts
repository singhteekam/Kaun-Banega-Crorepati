import { useCallback } from 'react';
import { useAsync, type AsyncState } from '@/hooks/useAsync';
import { logAdminAction } from '@/lib/admin-api';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

export interface AdminResource<T> extends AsyncState<T> {
  /**
   * Runs a write, then reloads the list and records it in the activity log (success text + detail).
   * Success shows a toast; failure shows an error toast with Retry.
   * Resolves to true when the write succeeded, so dialogs know whether to close.
   */
  mutate: (action: () => Promise<void>, success: string, failure: string, detail?: string) => Promise<boolean>;
}

export function useAdminResource<T>(load: () => Promise<T>, deps: readonly unknown[], errorTitle: string): AdminResource<T> {
  const state = useAsync(load, deps, { errorTitle });
  const { reload } = state;

  const mutate = useCallback(
    async function run(action: () => Promise<void>, success: string, failure: string, detail = ''): Promise<boolean> {
      try {
        await action();
        showSnackbar(success, 'Your change is live for every player.', { variant: 'success' });
        // The change itself succeeded; a missing log line must not turn it into an error for the admin.
        void logAdminAction(success, detail).catch(() => undefined);
        reload();
        return true;
      } catch (e) {
        showErrorToast(failure, describeError(e), () => void run(action, success, failure, detail));
        return false;
      }
    },
    [reload]
  );

  return { ...state, mutate };
}
