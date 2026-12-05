import { sql } from 'drizzle-orm';
import { check, date, foreignKey, pgTable, time, uuid } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

/**
 * Personal reminders fire at their own date (and time, if set) in the user's time zone.
 * tracked_items.reminder_days_before is not used for this category.
 */
export const personalReminders = pgTable(
  'personal_reminders',
  {
    itemId: uuid('item_id').primaryKey(),
    category: itemCategoryEnum('category').notNull().default('reminder'),
    remindDate: date('remind_date', { mode: 'string' }).notNull(),
    // Local time in the user's time zone, e.g. "09:30". NULL = any time that day.
    remindTime: time('remind_time'),
  },
  (table) => [
    foreignKey({
      name: 'personal_reminders_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('personal_reminders_category_check', sql`${table.category} = 'reminder'`),
  ],
);
