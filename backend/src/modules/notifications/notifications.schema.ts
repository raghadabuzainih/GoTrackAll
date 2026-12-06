import { sql } from 'drizzle-orm';
import { date, index, pgEnum, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { trackedItems } from '../tracked-items/tracked-items.schema.js';
import { users } from '../users/users.schema.js';

// due_soon = "X days before a due date" reminder, reminder = a personal reminder firing
export const notificationKindEnum = pgEnum('notification_kind', ['due_soon', 'reminder']);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    itemId: uuid('item_id')
      .notNull()
      .references(() => trackedItems.id, { onDelete: 'cascade' }),
    kind: notificationKindEnum('kind').notNull(),
    // The due date this notification was about (a record of the past, not a copy of live data:
    // if the item's date changes later, this still says which date the user was notified about)
    dueDate: date('due_date', { mode: 'string' }).notNull(),
    // Text saved when the notification was created, e.g. "Passport expires in 7 days (27 Dec)"
    message: text('message').notNull(),
    readAt: timestamp('read_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // One notification per item, per kind, per due date: this is what prevents duplicates
    unique('notifications_item_kind_due_date_unique').on(table.itemId, table.kind, table.dueDate),
    // Notification list: newest first
    index('notifications_user_created_idx').on(table.userId, table.createdAt.desc()),
    // Unread badge count
    index('notifications_user_unread_idx').on(table.userId).where(sql`${table.readAt} IS NULL`),
  ],
);

export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
