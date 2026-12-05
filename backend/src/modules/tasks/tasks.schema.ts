import { sql } from 'drizzle-orm';
import { check, date, foreignKey, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

/** Task-specific fields. Common fields (title, status, reminder...) are in tracked_items. */
export const tasks = pgTable(
  'tasks',
  {
    itemId: uuid('item_id').primaryKey(),
    // Always 'task'; together with item_id it points to a tracked_items row of category 'task'
    category: itemCategoryEnum('category').notNull().default('task'),
    description: text('description'),
    deadline: date('deadline', { mode: 'string' }).notNull(),
  },
  (table) => [
    foreignKey({
      name: 'tasks_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('tasks_category_check', sql`${table.category} = 'task'`),
  ],
);
