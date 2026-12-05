import { sql } from 'drizzle-orm';
import { check, date, foreignKey, pgTable, uuid } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

/** Food & groceries */
export const foodItems = pgTable(
  'food_items',
  {
    itemId: uuid('item_id').primaryKey(),
    category: itemCategoryEnum('category').notNull().default('food'),
    expiryDate: date('expiry_date', { mode: 'string' }).notNull(),
  },
  (table) => [
    foreignKey({
      name: 'food_items_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('food_items_category_check', sql`${table.category} = 'food'`),
  ],
);
