import type { Request, Response } from 'express';
import { getAuthUser } from '../../middlewares/auth.middleware.js';
import {
  countUnreadNotifications,
  listNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from './notifications.service.js';
import type { ListNotificationsQuery } from './notifications.validation.js';

// GET /api/notifications?unread=true
export async function list(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: await listNotifications(user.id, req.query as ListNotificationsQuery) });
}

// GET /api/notifications/unread-count
export async function unreadCount(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  res.json({ data: { count: await countUnreadNotifications(user.id) } });
}

// PATCH /api/notifications/:id/read
export async function markAsRead(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  await markNotificationAsRead(user.id, req.params.id as string);
  res.json({ data: { message: 'Notification marked as read' } });
}

// PATCH /api/notifications/read-all
export async function markAllAsRead(req: Request, res: Response): Promise<void> {
  const user = getAuthUser(req);
  const updated = await markAllNotificationsAsRead(user.id);
  res.json({ data: { updated } });
}
