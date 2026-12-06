import { useCallback, useEffect, useState } from 'react';
import { notificationsApi } from '../api/notifications.api';

/** How often to ask the backend for new notifications (the backend checks every minute too) */
const CHECK_EVERY_MS = 60_000;

/**
 * The number of unread notifications, checked once now and then every 60 seconds.
 * Call refresh() after marking notifications as read to update it straight away.
 */
export function useUnreadCount() {
  const [count, setCount] = useState(0);

  const refresh = useCallback(() => {
    notificationsApi.unreadCount().then(
      (newCount) => setCount(newCount),
      // Not important enough to show an error: the next check will try again
      () => undefined,
    );
  }, []);

  useEffect(() => {
    let stopped = false;
    const check = () =>
      notificationsApi.unreadCount().then(
        (newCount) => {
          if (!stopped) setCount(newCount);
        },
        () => undefined,
      );

    void check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    // Stop checking when the user logs out (the component disappears)
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, []);

  return { count, refresh };
}
