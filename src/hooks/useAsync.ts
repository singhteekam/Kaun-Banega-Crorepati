import { useCallback, useEffect, useRef, useState } from 'react';
import { describeError, showErrorToast } from '@/stores/snackbar';

export interface AsyncState<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Runs `load` when `deps` change (and on reload()). Failures show an error toast with Retry
 * and are returned as `error` so the screen can render its own error state.
 * Pass `enabled: false` to wait (e.g. until a user is signed in).
 */
export function useAsync<T>(
  load: () => Promise<T>,
  deps: readonly unknown[],
  { errorTitle, enabled = true }: { errorTitle: string; enabled?: boolean }
): AsyncState<T> {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const loadRef = useRef(load);
  loadRef.current = load;

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadRef
      .current()
      .then((value) => {
        if (!cancelled) setData(value);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const message = describeError(e);
        setError(message);
        showErrorToast(errorTitle, message, reload);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, attempt, errorTitle, reload, ...deps]);

  return { data, loading, error, reload };
}
