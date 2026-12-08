import { useCallback } from 'react';
import { useAsync, type AsyncState } from '@/hooks/useAsync';
import { describeError, showErrorToast, showSnackbar } from '@/stores/snackbar';

export interface AdminResource<T> extends AsyncState<T> {
  /**
   * Runs a write, then reloads the list. Success shows a toast; failure shows an error toast with Retry.
   * Resolves to true when the write succeeded, so dialogs know whether to close.
   */
  mutate: (action: () => Promise<void>, success: string, failure: string) => Promise<boolean>;
}

export function useAdminResource<T>(load: () => Promise<T>, deps: readonly unknown[], errorTitle: string): AdminResource<T> {
  const state = useAsync(load, deps, { errorTitle });
  const { reload } = state;

  const mutate = useCallback(
    async function run(action: () => Promise<void>, success: string, failure: string): Promise<boolean> {
      try {
        await action();
        showSnackbar(success, 'Your change is live for every player.', { variant: 'success' });
        reload();
        return true;
      } catch (e) {
        showErrorToast(failure, describeError(e), () => void run(action, success, failure));
        return false;
      }
    },
    [reload]
  );

  return { ...state, mutate };
}
