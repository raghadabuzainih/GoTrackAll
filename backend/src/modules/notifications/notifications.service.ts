import { and, desc, eq, isNull } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { notFound } from '../../utils/app-error.js';
import { trackedItems, type ItemCategory } from '../tracked-items/tracked-items.schema.js';
import { notifications } from './notifications.schema.js';
import type { ListNotificationsQuery } from './notifications.validation.js';

const MAX_NOTIFICATIONS = 50;

export type NotificationView = {
  id: string;
  itemId: string;
  // From the item, so the frontend can show an icon and link to it
  category: ItemCategory;
  kind: 'due_soon' | 'reminder';
  dueDate: string;
  message: string;
  readAt: Date | null;
  createdAt: Date;
};

/** The user's newest notifications (all, or only unread). */
export async function listNotifications(userId: string, query: ListNotificationsQuery): Promise<NotificationView[]> {
  const conditions = [eq(notifications.userId, userId)];
  if (query.unread) {
    conditions.push(isNull(notifications.readAt));
  }

  return db
    .select({
      id: notifications.id,
      itemId: notifications.itemId,
      category: trackedItems.category,
      kind: notifications.kind,
      dueDate: notifications.dueDate,
      message: notifications.message,
      readAt: notifications.readAt,
      createdAt: notifications.createdAt,
    })
    .from(notifications)
    .innerJoin(trackedItems, eq(trackedItems.id, notifications.itemId))
    .where(and(...conditions))
    .orderBy(desc(notifications.createdAt))
    .limit(MAX_NOTIFICATIONS);
}

/** For the badge on the bell icon. */
export async function countUnreadNotifications(userId: string): Promise<number> {
  return db.$count(notifications, and(eq(notifications.userId, userId), isNull(notifications.readAt)));
}

export async function markNotificationAsRead(userId: string, notificationId: string): Promise<void> {
  const updated = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)))
    .returning({ id: notifications.id });

  if (updated.length === 0) {
    throw notFound('Notification not found');
  }
}

/** Marks every unread notification as read. Returns how many were updated. */
export async function markAllNotificationsAsRead(userId: string): Promise<number> {
  const updated = await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
    .returning({ id: notifications.id });

  return updated.length;
}
