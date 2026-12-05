import { sql } from 'drizzle-orm';
import { check, date, foreignKey, pgTable, uuid } from 'drizzle-orm/pg-core';
import { itemCategoryEnum, trackedItems } from '../tracked-items/tracked-items.schema.js';

export const medicines = pgTable(
  'medicines',
  {
    itemId: uuid('item_id').primaryKey(),
    category: itemCategoryEnum('category').notNull().default('medicine'),
    expiryDate: date('expiry_date', { mode: 'string' }).notNull(),
  },
  (table) => [
    foreignKey({
      name: 'medicines_item_fk',
      columns: [table.itemId, table.category],
      foreignColumns: [trackedItems.id, trackedItems.category],
    }).onDelete('cascade'),
    check('medicines_category_check', sql`${table.category} = 'medicine'`),
  ],
);
