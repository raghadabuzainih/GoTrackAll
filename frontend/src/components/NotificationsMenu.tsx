import {
  Alert,
  Badge,
  Box,
  Button,
  CircularProgress,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Popover,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router';
import { getErrorMessage } from '../api/client';
import bellIcon from '../assets/icons/bell.svg';
import { notificationsApi } from '../api/notifications.api';
import { getCategory } from '../constants/categories';
import { useUnreadCount } from '../hooks/useUnreadCount';
import type { AppNotification } from '../types/api';
import { tokens } from '../theme';
import { formatDateTime } from '../utils/dates';
import { MaskIcon } from './MaskIcon';

/**
 * The bell in the top bar: a red badge with the number of unread notifications
 * (checked every 60 seconds). Clicking it opens the list of notifications.
 */
export function NotificationsMenu() {
  const navigate = useNavigate();
  const { count, refresh } = useUnreadCount();
  // The bell button the list is attached to; null = list closed
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The list is loaded every time it is opened, so it is always fresh
  async function open(event: MouseEvent<HTMLElement>) {
    setAnchorEl(event.currentTarget);
    setError(null);
    try {
      setNotifications(await notificationsApi.list());
      refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const close = () => setAnchorEl(null);

  /** Show this notification as read on screen without reloading the list */
  function showAsRead(id: string) {
    const now = new Date().toISOString();
    setNotifications((list) => list?.map((item) => (item.id === id ? { ...item, readAt: now } : item)) ?? null);
  }

  // Clicking a notification marks it as read and opens the item's category page
  async function openNotification(notification: AppNotification) {
    close();
    navigate(getCategory(notification.category).path);
    if (!notification.readAt) {
      showAsRead(notification.id);
      // If this fails it simply stays unread; the badge below shows the real count
      await notificationsApi.markRead(notification.id).catch(() => undefined);
      refresh();
    }
  }

  async function markAllRead() {
    try {
      await notificationsApi.markAllRead();
      const now = new Date().toISOString();
      setNotifications((list) => list?.map((item) => ({ ...item, readAt: item.readAt ?? now })) ?? null);
      refresh();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton sx={{ color: tokens.ink }} aria-label={`Notifications (${count} unread)`} onClick={open}>
          <Badge badgeContent={count} color="error" max={99}>
            <MaskIcon src={bellIcon} size={19} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={anchorEl !== null}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { variant: 'outlined', sx: { mt: 1, width: 380, maxWidth: 'calc(100vw - 16px)', boxShadow: '0 8px 24px rgba(35,53,50,0.08)' } } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', px: 2, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
          <Typography sx={{ fontSize: 17, fontWeight: 600, color: tokens.ink, flexGrow: 1 }}>Notifications</Typography>
          <Button size="small" onClick={markAllRead} disabled={count === 0}>
            Mark all as read
          </Button>
        </Box>

        <Box sx={{ maxHeight: 420, overflowY: 'auto' }}>
          {error && (
            <Alert severity="error" sx={{ m: 2 }}>
              {error}
            </Alert>
          )}

          {!error && notifications === null && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          )}

          {notifications?.length === 0 && (
            <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>No notifications yet.</Typography>
          )}

          {notifications && notifications.length > 0 && (
            <List disablePadding>
              {notifications.map((notification) => {
                const { icon } = getCategory(notification.category);
                const unread = !notification.readAt;
                return (
                  <ListItemButton
                    key={notification.id}
                    divider
                    onClick={() => openNotification(notification)}
                    sx={{ alignItems: 'flex-start', bgcolor: unread ? tokens.bg : undefined }}
                  >
                    <ListItemIcon sx={{ minWidth: 34, mt: 0.5, color: unread ? tokens.teal : tokens.muted }}>
                      <MaskIcon src={icon} />
                    </ListItemIcon>
                    <ListItemText
                      primary={notification.message}
                      secondary={formatDateTime(notification.createdAt)}
                      slotProps={{
                        primary: { sx: { fontSize: 13, color: tokens.ink, fontWeight: unread ? 600 : 400, overflowWrap: "anywhere" } },
                        secondary: { sx: { fontSize: 11, color: tokens.muted } },
                      }}
                    />
                    {/* A small dot for unread notifications */}
                    {unread && (
                      <Box
                        aria-label="Unread"
                        sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main', mt: 1, ml: 1, flexShrink: 0 }}
                      />
                    )}
                  </ListItemButton>
                );
              })}
            </List>
          )}
        </Box>
      </Popover>
    </>
  );
}
