import { useCallback, useEffect, useState } from 'react';
import { api, ApiError } from '../api/client';

type FetchResult<T> = {
  // Which request this result belongs to (path + reload counter)
  key: string;
  data?: T;
  error?: ApiError;
};

/**
 * Loads data from the API when the component appears (and again when `path` changes).
 *
 *   const { data: tasks, loading, error, reload } = useFetch<Task[]>('/tasks');
 *
 * Call reload() after creating / updating / deleting something to fetch fresh data.
 * While reloading, the previous data stays on screen (no flicker).
 */
export function useFetch<T>(path: string) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<FetchResult<T> | null>(null);

  const key = `${path}#${reloadCount}`;

  useEffect(() => {
    // If the component disappears (or path changes) before the answer arrives, ignore it
    let ignore = false;

    api.get<T>(path).then(
      (data) => {
        if (!ignore) setResult({ key, data });
      },
      (error: unknown) => {
        if (!ignore) {
          const apiError = error instanceof ApiError ? error : new ApiError(0, 'Something went wrong');
          setResult({ key, error: apiError });
        }
      },
    );

    return () => {
      ignore = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return {
    data: result?.data ?? null,
    error: result?.key === key ? (result.error ?? null) : null,
    loading: result?.key !== key,
    reload,
  };
}
