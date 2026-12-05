import { sql } from 'drizzle-orm';
import {
  check,
  index,
  pgEnum,
  pgTable,
  smallint,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from '../users/users.schema.js';

export const itemCategoryEnum = pgEnum('item_category', [
  'task',
  'document',
  'debt',
  'personal_care',
  'medicine',
  'food',
  'reminder',
]);

export type ItemCategory = (typeof itemCategoryEnum.enumValues)[number];

/**
 * Shared parent table: one row for every tracked item, whatever its category.
 * Category-specific fields (and dates) live in the category's own table,
 * which points back here with item_id.
 */
export const trackedItems = pgTable(
  'tracked_items',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    category: itemCategoryEnum('category').notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    // How many days before the due date the user gets notified (0 = on the due date itself)
    reminderDaysBefore: smallint('reminder_days_before').notNull().default(1),
    // NULL = active. Set when a task is marked as done or a debt as paid.
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    // Lets each category table reference (id, category), so a task row can only point to a 'task' item
    unique('tracked_items_id_category_unique').on(table.id, table.category),
    check('tracked_items_reminder_days_before_range', sql`${table.reminderDaysBefore} BETWEEN 0 AND 365`),
    // Category list pages: "my tasks, newest first"
    index('tracked_items_user_category_created_idx').on(table.userId, table.category, table.createdAt),
    // Dashboard and reminders: "my items that are not done yet"
    index('tracked_items_user_active_idx').on(table.userId).where(sql`${table.completedAt} IS NULL`),
  ],
);

export type TrackedItem = typeof trackedItems.$inferSelect;
