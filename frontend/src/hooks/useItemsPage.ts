import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { getErrorMessage } from '../api/client';
import { useFetch } from './useFetch';

/**
 * Everything a category page needs, in one place:
 *
 *   const page = useItemsPage<Task>('/tasks');
 *
 * - page.items / loading / error / reload: the list from the API
 * - page.editing: the item being edited, 'new' while adding one, or null (form closed)
 * - page.deleting: the item waiting for "Are you sure?", or null
 * - page.run(action): runs an action (e.g. mark as done), then reloads the list;
 *   if it fails, the message goes into page.actionError (shown in a snackbar)
 *
 * Opening the page as e.g. /tasks?new=1 opens the "Add" form straight away
 * (used by "Quick add" on the dashboard).
 */
export function useItemsPage<Item>(path: string) {
  const { data, error, loading, reload } = useFetch<Item[]>(path);
  const [searchParams, setSearchParams] = useSearchParams();
  const [editing, setEditing] = useState<Item | 'new' | null>(() => (searchParams.has('new') ? 'new' : null));
  const [deleting, setDeleting] = useState<Item | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Remove "?new=1" from the address bar once the form is open, so a refresh doesn't reopen it
  useEffect(() => {
    if (searchParams.has('new')) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  async function run(action: () => Promise<unknown>) {
    try {
      await action();
      reload();
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  }

  return {
    items: data ?? [],
    loading,
    error,
    reload,
    editing,
    setEditing,
    deleting,
    setDeleting,
    actionError,
    clearActionError: () => setActionError(null),
    run,
    /** Call from a form after a successful save: closes the form and reloads the list. */
    onSaved: () => {
      setEditing(null);
      reload();
    },
  };
}
